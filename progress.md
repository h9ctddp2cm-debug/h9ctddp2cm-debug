# 上肢功能復康訓練 · 多活動遊戲 — 開發記錄

Original prompt: Fix Level 6–7 interactions: make light clothes-peg press detection easier without claiming tool/force sensing; keep bare three-finger pinch held through transport until a stabilized reopen; enlarge Level 6–7 dim sum and steamers 1.5× without collisions; and make Home/Back/Stop safely return to level selection.

## 2026-09-01 v78 release-blocker repair
- Replaced the Level 5 dim-sum public spawn positions with deterministic responsive slot/radius geometry. Portrait uses one centred upper-lower-half source plus two lower sources; landscape uses three lower-row sources. Radius is maximised subject to canvas edges, the complete lower-half boundary and a 12–24 px responsive visible gap, preserving large patient-facing images.
- Five browser geometry regressions now cover **390×844, 820×1180, 768×1024, 320×568 and 1180×820**. Every size has exactly **3** source objects and **2** steamers; all complete source circles are below the midpoint, all complete steamers are above it, every source is in bounds, and the measured minimum pairwise gaps are respectively **15.6, 20.5, 19.2, 12.0 and 20.5 px** with deterministic restart geometry.
- Added a deterministic public-build sanitizer. Complete research setup/results/protocol/export modules are removed with `PUBLIC_BUILD_REMOVE` regions; the shared script is specialized with research mode fixed off and whole-program dead-code elimination. A checksum-pinned Terser 5.44.0 bundle is vendored for reproducible offline builds.
- `scripts/build-dist.sh` now sanitizes both `index.html` and research-only localization, then fails closed on residual research/pilot DOM, state, constants, functions, handlers, exports, protocol copy or hidden/direct routes anywhere in `dist/public`. The final build contains **189 files (88M)**; whole-dist static audits found **0** research/pilot/protocol-copy and **0** forbidden DOM/state/handler/export/route matches.
- A browser isolation probe loaded `dist/public/index.html` with intervention/autostart/participant query parameters plus `#research`, dispatched load/history/hash activation events and attempted to reveal/click matching hidden nodes. No research DOM/global or calibration route existed, while Level 5 navigation and the retained rest, stop and safety-pause controls remained functional (**4/4 isolation tests passed**).
- Final validation: complete Node suite **441 total / 438 passed / 0 failed / 3 intentional skips**; Level 2–6 technical validator **168/168**; all source inline blocks, sanitizer, test modules and rebuilt-public JavaScript parsed; `git diff --check` passed.
- Fresh, visually inspected initial-state previews for **820×1180**, **768×1024** and **1180×820**, five-size geometry JSON, browser/static/build/syntax/test logs and technical-validator results are stored outside the repository at `/home/user/workspace/v78_blocker_fix_evidence_20260901/`. No deployment, commit or push was performed.

## 2026-09-01 v76 Level 5–6 patient visual cues
- Bedside feedback identified three barriers in Levels 5–6: the play objects were still too small, the top of the screen contained too many competing words, and the abstract circle did not clearly show when to grasp or release.
- Public Level 5–6 gameplay now uses one large high-contrast action cue. The top rule strip, verbose canvas order banners and non-essential score counters are hidden during play; only the timer remains at the lower left. Advanced activity buttons remain available without their multi-line instruction panel.
- The tracked cursor now shows a large `✋` when the patient should keep the hand open and a large `✊` when the hand should close or keep holding. A short Traditional Chinese action phrase is always shown with the emoji, so meaning never depends on the platform-specific emoji alone.
- Standard Level 5 objects are enlarged from a 1.18× to 1.36× public-mode boost. Standard Level 6 objects and Level 5–6 targets gain a further 1.16× boost; the wide three-item cloth-peg layout uses a collision-safe 1.10× boost and wider fixed slots. Cooking props, mahjong tiles and flower-palette items are also enlarged.
- Gesture meaning is classified from the fixed internal action key before language translation, so English open/waiting prompts keep the correct `✋` cue. The large canvas hands and all advanced-layout enlargements are explicitly public-only; research sessions retain their pre-v76 cursor and geometry.
- Interaction thresholds, affected-hand-only admission, fresh-frame checks, open-before-close arming, stabilized release dwell and Level 6 dual-digit reopen requirements are unchanged.
- Final automated validation: full suite **394 total / 391 passed / 0 failed / 3 intentional skips**; focused Level 6 plus v76 suite **52/52**, including direct English-browser cue verification; technical validator **168/168**; JavaScript syntax and `git diff --check` passed.
- iPad visual QA passed at **820×1180 portrait** and **1180×820 landscape** for Level 5 fridge and Level 6 cloth-peg laundry. All four views had one visible HUD item, no prompt/control overlap, no item overlap and no horizontal overflow.
- `dist/public` was rebuilt with **185 files (87M)** and aligned v76 app, manifest and service-worker markers. The callable `window.__qa` block is absent from production; no external URL is present.
- Independent release security review returned **SHIP** with no Critical, High, Medium, or release-blocking Low findings.

## 2026-08-28 v66 Level 6 calibration fresh-frame repair
- Reproduced the bedside symptom from the supplied iPhone recording: the selected hand is clearly visible in the calibration camera, but all three checks remain incomplete and the status stays `尚未偵測`.
- Confirmed two linked v65 regressions. First, `detectWrist(videoEl, frame)` became fail-closed for stale or missing frame authority while `startCalibLoop()` still called it without the current decoded-frame status. Second, the legacy `isGrossTabletop()` route initialized Pose instead of Hand Landmarker for normal Level 6. Either defect kept a clearly visible hand permanently at `尚未偵測`.
- The calibration loop now polls `level4FrameStatus(video)` once per animation iteration and passes that exact fresh-frame result into every hand-detection path. Normal Level 6 is excluded from the Pose-only model-loading branch and initializes Hand Landmarker before calibration. Camera startup also starts/rebinds the freshness monitor for the calibration video and for a reused stream.
- Preserved selected-affected-hand admission, two-hand handedness filtering, low-confidence rejection, fresh-generation safeguards, all-six tripod-pinch interaction, no shoulder/elbow dependency, and one camera-permission request per page session.
- Added focused regressions for calibration frame propagation, decoded-frame startup, and calibration-to-game stream reuse. Version markers are aligned to `v66-20260828-level6-calibration-fresh-frame`.
- Final validation passed: complete Node suite **273 total / 270 passed / 0 failed / 3 intentional skips**; focused Level 6/camera/tracking suite **81/81**; technical validator **165/165** including Level 6 **46/46**; embedded/module JavaScript syntax, `git diff --check`, production marker alignment and QA-hook exclusion all passed. `dist/public` was rebuilt with **134 files (83M)**.
- Rebuilt-production iPad visual QA passed at **820×1180 portrait** and **1180×820 landscape**. The exact six-card Level 6 catalog, selected task lock, hidden angle panel, absent duplicate picker/difficulty labels, no horizontal overflow and no console/page errors were confirmed and the screenshots were visually inspected.
- Independent release security/privacy review returned **PASS with no BLOCK or WARN findings**. The official GitHub Pages `gh-pages` branch was updated at commit `dba38d0`, and the live URL was verified to serve v66 in Traditional Chinese with the correct six Level 6 activities.
- Remaining limitation: automated landmark tests and layout verification do not replace supervised bedside testing of real affected-hand visibility, tripod aperture, tool occlusion, ward lighting and handedness confidence on the target iPad.

## 2026-08-28 v65 all Level 6 games use tripod pinch
- Changed all six normal-flow Level 6 activities (`flowers`, `chopstick_dimsum`, `peg_laundry`, `cards`, `mahjong`, `cooking`) to `gameType:'pinch'`. The selected affected hand and fresh Hand Landmarker generation now exclusively control open preparation, pickup, hand-position transport and release. Pose/shoulder/elbow state cannot arm, move, gate or score a Level 6 task; the pilot research tool-mode routing remains unchanged.
- Unified chopstick and cloth-peg interaction with the same normalized thumb–index/thumb–middle tripod aperture. The detector accepts either two moderately closed digits or one clearly closed plus one moderately close digit, preserves close/reopen hysteresis and personalized calibration, and requires a stabilized open observation before a sustained light closure. Both digits must visibly reopen for release.
- Normal Level 6 rejects stale/repeated generations, missing/partial landmarks, missing or low-confidence handedness, and the wrong anatomical side. Invalid frames clear partial pickup/release dwell and never receive the detector-loss grace used by easier levels.
- Replaced normal Level 6 shoulder/index-middle-flexion wording with concise Chinese/English tripod-pinch wording. The six catalog cards remain the only task picker; legacy `dimsum`/`laundry`, the duplicate setup picker and difficulty labels remain absent.
- Added deterministic all-six-task coverage for `gameType:'pinch'`, open-before-close, asymmetric light closure, static-close rejection, fresh-generation admission, wrong/missing/uncertain hand rejection, hand-position transport with missing shoulder/elbow/wrist pose, and stabilized reopen release. Corrected the two-target landscape spacing exposed when every task adopted the pinch sizing profile.
- Version markers are aligned to `v65-20260828-level6-tripod-pinch-all-games`; `dist/public` was rebuilt with **134 files (83M)**.
- Final validation: focused Level 6 suite **44/44**; full Node suite **271 total / 268 passed / 0 failed / 3 intentional skips**; technical validator **165/165** (Level 6 **46/46**); all `tools/checkjs.sh` blocks, `git diff --check`, build and source/dist version assertions passed.
- Practical Playwright QA passed at **820×1180 portrait** and **1180×820 landscape**: exact six-card catalog, all-six setup copy free of shoulder/elbow instructions, no duplicate picker/angle panel/difficulty labels, asymmetric light pickup, missing-pose hand transport and reopen scoring, no horizontal overflow, and no console/page errors. Screenshots and JSON evidence are in `/home/user/workspace/ych_rehab_qa_artifacts/v65-level6-tripod-pinch-all-games/`.
- Limitation: automated camera inputs are deterministic synthetic Hand Landmarker frames. Real iPad lighting, occlusion, handedness confidence and an individual stroke participant’s available aperture still require supervised bedside confirmation before release.

## 2026-08-27 v64 Level 6 duplicate task picker removed
- Removed the complete Level 6 setup `任務 / Task` card, including its selected summary, six task buttons, task description, and therapist-details subsection. The six Level 6 activity-library cards remain the sole public task-selection surface in Traditional Chinese and English.
- Added an explicit activity-library lock (`level6LockedTheme`) that binds the selected Level 6 theme and task before setup and reasserts the pair before calibration and gameplay. Affected-side and other setup controls cannot rewrite it; returning from calibration or the library and re-entering the same card preserves it.
- Kept all six Level 6 games and their existing interaction engines, selected-hand tracking, fixed internal shoulder endpoint, and the separate research tool-mode path unchanged. QA-only selection/screen helpers remain inside the stripped `window.__qa` block.
- Added normal-card regressions for every Level 6 activity in both languages, including matching setup title/instructions, absent duplicate picker, affected-side persistence, calibration back flow, library back/re-entry, and same-task game launch. Extended the technical validator with the six locked-library flows.
- App, manifest, and service-worker identifiers are aligned to `v64-20260827-level6-no-duplicate-task-picker`.
- Final validation: focused Level 6 suite **36/36**; full Node suite **263 total / 260 passed / 0 failed / 3 intentional skips**; source technical validator **157/157** (Level 6 **38/38**); all inline/module syntax checks and `git diff --check` passed. `dist/public` was rebuilt with **134 files (83M)** and contains no duplicate picker markup or QA/runtime test hooks.
- Rebuilt-public Playwright QA passed all **24/24** Level 6 card/language/viewport flows at **820×1180 portrait** and **1180×820 landscape**, with no console/page errors or horizontal overflow. The affected-side and library back/re-entry checks kept the selected title unchanged; screenshots were visually inspected and showed the compact setup with no task-selector card. Evidence is under `/home/user/workspace/ych_rehab_qa_artifacts/v64-level6-no-duplicate-task-picker/`.

## 2026-08-26 v58 Level 2 original horizontal table-wiping lane
- Restored the original dim-sum table-wiping screen logic for Level 2: one object starts at the patient's midline, moves horizontally toward the selected affected side, and returns to midline to re-arm.
- Replaced the incorrect vertical dashed lane and upward arrow with a horizontal lane and side-specific arrow: right affected side points right; left affected side points left.
- The guide, object path, and target now share one geometry helper so their positions cannot drift apart.
- Added regression coverage for horizontal direction and guide/object/target alignment.

## 2026-08-26 v56 Level 2 shoulder horizontal abduction only
- Level 2 now exposes exactly one activity: the selected affected forearm remains supported on the tabletop, moves from midline outward toward the affected side through shoulder horizontal abduction, then returns to midline to re-arm.
- Added `level2-horizontal-abduction-controller.js`. Progress uses aspect-corrected selected wrist and elbow displacement relative to the shoulder-centred outward torso axis and shoulder span. Elbow displacement is permissive upper-limb confirmation only; elbow angle never controls progress.
- The controller fails closed for missing selected shoulder/elbow/wrist or torso landmarks, meaningful torso translation/lean, incoherent wrist-only/forearm-only or elbow-only movement, duplicate/stale/out-of-order generations, and unavailable module state. It never substitutes the unaffected arm/hand or a therapist hand; display mirroring does not alter anatomical selection.
- Level 2 availability, all fallbacks and QA launch paths are locked to `bilateral`. Pickup, grasp/release, forward reach, circle, second-hand and legacy elbow-calibration dependencies were removed from Level 2 copy, scoring, HUD, results and localization. Scoring uses `correctCount` repetitions with outward-once/return-rearm hysteresis.
- Level 2 no longer invokes or displays the legacy flexed/extended elbow calibration and is excluded from elbow-calibration adaptive invalidation. Levels 3–7 and standalone legacy module code remain intact.
- Camera permission remains enabled. One active stream and the promise-cached Hand/Pose models are reused across screens, levels and games in the same page session; navigation suspends frame admission without stopping tracks. The single page-session camera request still begins from the explicit participant gesture, and hardware is released only on non-bfcache page teardown.
- App, manifest and service-worker identifiers are aligned at `v57-20260826-level2-horizontal-abduction-clean-ui`; `dist/public` was rebuilt with **134 files (83M)** and includes the new controller in the offline inventory.
- Validation: focused camera/Level 2/browser suite **35/35**; deterministic Level 2 matrix **11/11**; full Node suite **226 total / 223 passed / 0 failed / 3 intentional skips**; embedded JavaScript and module syntax checks passed; source technical validator **142/142** (Level 2 **37/37**); `git diff --check` passed. The production dist intentionally removes `window.__qa`, so that browser validator is unsupported against dist; dist marker, asset, offline-inventory and QA-exclusion checks passed. Physical iPad camera/framing and bedside clinical movement remain required.
- Final release QA confirmed the single Level 2 game and concise setup at **1180×820 landscape** and **820×1180 portrait**, with no elbow calibration, pickup/grasp/release, circular-path or timing controls, no horizontal overflow and no console/page errors. Security review found **0 BLOCK** issues. The verified v57 distribution was published to the official HTTPS GitHub Pages site from commit `17cce74`.

## 2026-08-26 v55 Level 2 outward shoulder horizontal abduction
- Confirmed the easier Level 2 activity matches the supplied bedside example: the forearm remains supported and slides from midline outward toward the affected side, then returns to midline.
- The selected affected wrist directly drives one large dim-sum object. No virtual pickup, grasp, release or dwell gate is used.
- Level 2 remains limited to two non-duplicated graded activities: easier outward shoulder horizontal abduction, and harder supported forward reach followed by horizontal abduction/adduction circles.
- App, manifest and service-worker identifiers are aligned at `v55-20260826-level2-outward-abduction`.
- Focused Level 2/tracking/adaptive tests passed **57/57**; the full Node suite and embedded JavaScript checks passed. Source technical validation passed **202/202** (Level 2: **97/97**). iPad landscape and portrait QA showed both cards, loaded images and no horizontal overflow.

## 2026-08-26 v54 Level 2 simplified to two graded games
- Reduced the Level 2 library to two non-duplicated supported activities only.
- Easier: tabletop shoulder horizontal abduction/adduction from midline toward the affected side and back.
- Harder: supported forward shoulder flexion with elbow extension, followed by shoulder horizontal abduction/adduction in a circular path.
- Reused the existing selected-affected-arm-only tracking and ordered path safeguards; removed the visible Level 2 show/hide and auto-rotation picker.
- App, manifest and service-worker identifiers are aligned at `v54-20260826-level2-two-graded-games`.

## 2026-08-26 v53 Level 2 shoulder horizontal flexion/extension restored
- Restored the first Level 2 supported game’s patient-facing name as 「肩水平屈曲／伸展」 instead of the ambiguous internal legacy label 「雙手患側外滑」.
- Clarified the movement sequence: supported outward slide toward the affected side = shoulder horizontal extension; return to midline = shoulder horizontal flexion.
- The game remains the first independent Level 2 activity and continues to track only the selected affected wrist while allowing the unaffected hand to assist.
- Added a regression test that locks the visible picker label, theme title, movement wording and first-position registration.
- App, manifest and service-worker identifiers are aligned at `v53-20260826-level2-horizontal-flexion-extension`.

## 2026-08-26 v52 Level 5 right-hand label correction
- Fixed the v51 selected-side-only regression that rejected the anatomical right hand. Current MediaPipe Tasks Hand Landmarker labels the raw unmirrored decoded camera frame anatomically; v51 incorrectly applied the legacy MediaPipe Hands swap a second time.
- CSS `scaleX(-1)` remains presentation-only and cannot change side selection. The conversion now swaps only when inference pixels are explicitly mirrored.
- Level 5 still requests two candidates and fails closed when handedness is missing or only the opposite hand is present; candidate zero, the unaffected hand and a therapist hand are never fallbacks.
- Deterministic tests cover selected right and left hands for unmirrored and actually mirrored inference inputs, plus missing/opposite-only rejection.
- App, manifest, and service-worker identifiers are aligned at `v52-20260826-right-hand-label-fix`.

## 2026-08-26 v50 fixed zero-degree start
- Level 3 and Level 4 now use the participant-specific calibrated 0° position as the only start and return position for every object and repetition. The previous 10°/20° randomized starts were removed from controller logic, setup details, rules and English localization.
- Target choices are unchanged: Level 3 remains 30°/40°/50°/60° and Level 4 remains 60°–180° in 10° increments. Automatic baseline calibration, target hold, selected-arm-only tracking and scoring-after-return remain unchanged.
- App, manifest and service-worker markers are aligned to `v50-20260826-zero-degree-start`.

## 2026-08-26 v49 offline clinical release
- Public/offline packaging now removes the Research Mode button and backend placeholder code and excludes all research, diagnostic sandbox, QA, test, archive and secret/config paths.
- The deterministic build makes every release file readable and generates a complete same-origin service-worker inventory. The v49 app, manifest and cache markers are aligned to `v49-20260826-offline-release`.
- Full Node suite passed **205 total / 202 passed / 0 failed / 3 intentional skips**. Source and rebuilt-public Level 2–7 technical validation each passed **211/211**. Embedded JavaScript checks and `git diff --check` passed.
- Offline audit passed: **133 public files**, zero external URL dependencies, zero research/backend markers, zero sandbox directories, zero unreadable files, and all **132** pre-existing static assets represented exactly once in the generated offline inventory.
- Tablet browser QA at **1180×820** confirmed no horizontal overflow, no broken images and no Research Mode entry. After service-worker takeover, all **133** requests were cached and the v49 page reloaded successfully under simulated offline mode with no console/page errors.
- A clean downloadable ZIP was created from `dist/public` only, with a Traditional Chinese offline-use guide. The archive contains **134 files**, passed `unzip -t`, and contains no forbidden public paths. Physical tablet camera tracking and first-install timing still require bedside verification.

## 2026-08-25 v48 in-memory language switch and Level 3–4 paired demonstrations
- Added one fixed, accessible globe menu with 「繁體中文」 and “English”. Every load starts in Traditional Chinese; the selection stays in memory only and is never written to browser storage.
- Added document, dynamic DOM, accessibility-attribute, canvas-label and speech localization. The existing research language renderer now follows the same global selection. Chinese mode removes routine duplicate English lines; English mode renders English interface copy and selects an English speech voice where available.
- Replaced each Level 3 and Level 4 card’s single GIF with two deterministic animated SVG demonstrations: active shoulder flexion with one cup on the left, and active-assisted shoulder flexion with both hands on a yellow flexible resistance bar on the right. The Level 3 pair depicts the 30–60° range and the Level 4 pair depicts movement from 60° or above; the fixed patient/body geometry contains no therapist or unrelated people.
- Source identifiers are aligned to `v48-20260825-language-demos`; `dist/public` was rebuilt with **140 files (84M)**.
- Final validation passed: focused language/demonstration/layout suite **49/49**; full Node suite **205 total / 202 passed / 0 failed / 3 intentional skips**; source and rebuilt-public technical validation **211/211 each**; JavaScript syntax, all **10** `tools/checkjs.sh` blocks, source/dist markers/assets and `git diff --check` passed.
- Tablet browser QA passed **17/17** checks at **820×1180 portrait** and **1180×820 landscape**, with no console/page errors or horizontal overflow. It covered the default/reset language, menu state and Escape path, exact locale labels, paired demo order/loading, English-only setup/game surfaces, target-hold selection and no globe/game-control overlap. Screenshots and reports are under `/home/user/workspace/ych_rehab_qa_artifacts/v48-language-demos/`.
- Visual review confirmed clean, fixed-camera patient figures, one-cup active and yellow-bar bilateral active-assisted movements, consistent proportions across sampled animation frames, readable labels and side-by-side layout. Physical iPad camera, microphone/speaker/TTS voice availability and bedside movement/occlusion still require device testing.

## 2026-08-25 v47 Level 3–4 target hold and concise patient UI
- Added a distinct Level 3–4 target-hold setting with exactly 「不用保持」 and 1–5 seconds; legacy object dwell remains available only to other levels. Fixed the CSS hidden-state and selected `aria-pressed` state after iPad QA exposed both timing rows.
- Reaching the prescribed shoulder target now gives an immediate large green check and positive sound, then (when hold is enabled) a large centred grey 5→1 countdown with Cantonese hold/count voice cues. Dropping below tolerance or receiving stale/invalid frames cannot advance hold; a drop resets/restarts it. Repetitions still score only after the required return.
- Removed the centre degree badge, retained the large left live readout, compacted the patient panel below the HUD, and moved iPad-portrait controls below the timer. Patient-facing setup, calibration, safety and game copy is substantially shorter; pain/discomfort reminders were removed from patient UI while internal safety and researcher/therapist detail remain.
- Aligned app, manifest and service-worker identifiers to `v47-20260825-target-hold-concise-ui`; rebuilt `dist/public` (135 files, 84M).
- Validation passed: focused final suite **43/43**; full Node suite **199 total / 196 passed / 0 failed / 3 intentional skips**; source and rebuilt-dist technical validation **211/211 each**; syntax, `tools/checkjs.sh`, source/dist markers and `git diff --check` passed.
- Browser QA passed at **1180×820 landscape** and **820×1180 portrait** with exact hold choices, real selection state, centred countdown, unobscured timer, contained left panel, no centre degree badge, no horizontal overflow and no console/page errors. Evidence is outside the repository at `/home/user/workspace/ych_rehab_qa_artifacts/v47-target-hold-concise/`. Synthetic camera/audio QA cannot replace bedside verification of real iPad camera tracking, speaker/TTS behaviour, lighting, occlusion or clinical movement tolerance.

## 2026-08-25 Level 3–4 relative shoulder start/end repair
- Repaired the failure reproduced in three tablet recordings: a camera/world arm-down reading near 25° is now captured automatically as the participant's camera zero instead of being compared directly with the displayed 0°/10°/20° object start.
- Shoulder gameplay uses one consistent selected-arm image-plane signal relative to that baseline. MediaPipe world angle remains diagnostic only, preventing unstable 116°–131° estimates from prematurely completing a target.
- Endpoint detection now uses normalized fresh-frame gates (86% outward, participant-specific return window) and latches a reached endpoint during target dwell. No therapist confirmation button is required.
- Whole-patient translation no longer triggers `torso-moved/person-changed`; torso continuity uses translation-invariant torso shape. A sustained shoulder-landmark rise is reported for therapist review without freezing valid shoulder elevation.
- Selected anatomical affected-arm indices, display-only mirroring, no opposite-arm fallback, stale-frame blocking and assisted-stick behavior are preserved. Level 3–4 now use direct shoulder-flexion control with a continuously moving large object, visible camera-estimated degrees, and no virtual grasp/release gate. Build/cache/manifest identifiers are aligned to `v45-20260825-live-shoulder-angle`.
- Controller hardening locks the selected side on the first admitted fresh frame (or the configured side), rejects any later side mismatch without switching arms, and rejects duplicate or older frame generations so replayed frames cannot accumulate target dwell credit.
- Final validation: full Node suite **190 total / 187 passed / 0 failed / 3 intentional skips**; focused shoulder/assisted/tracking suite **50/50**; source and rebuilt-public technical validation **211/211**; JavaScript syntax, `tools/checkjs.sh`, build and `git diff --check` passed. iPad landscape (1180×820) and portrait (820×1180) browser QA showed no page errors or horizontal overflow. Physical bedside testing remains required because browser/synthetic validation cannot establish medical-grade ROM accuracy.

## 2026-08-25 Level 3–4 patient-and-therapist GIFs
- Replaced the simplified geometric figures on the Level 3 and Level 4 cards with fictional detailed clinical illustrations matching the Level 2 visual language: an older seated patient and a female occupational therapist supervising from behind.
- Level 3 demonstrates unsupported forward shoulder flexion within 0°–60°. Level 4 demonstrates 0°–180°. The therapist remains hands-off and does not obscure the affected arm.
- Retained concise degree badges and the existing clinical target logic. Build/cache/manifest identifiers are aligned to `v43-20260825-patient-therapist-gifs`.
- Final focused regression suite passed 35/35; the full suite passed 182/185 with 3 intentional skips and 0 failures. Rebuilt-dist technical validation passed 211/211.
- Chrome tablet visual QA passed at 820×1180 portrait and 1180×820 landscape. Both GIFs loaded at 720×405, their moving frames showed shoulder elevation with both patient and therapist visible, and no horizontal overflow or card clipping was found.
- The rebuilt `dist/public` preview was redeployed for tablet testing.

## 2026-08-25 Concise assisted-stick labels
- Shortened the Level 3–4 patient-facing choices to 「主動 / Active」 and 「雙手持 1 磅棍（主動輔助） / Both hands: 1 lb stick (active-assisted)」, with one short selected-mode instruction only.
- Moved the longer selected-affected-arm-only tracking caveat into the existing camera setup/calibration guidance. Tracking logic and target ranges are unchanged.
- Build/cache/manifest identifiers are aligned to `v42-20260825-concise-stick-mode`.
- Focused tests passed 16/16; full Node suite passed 182/185 with 3 existing skips; source and rebuilt-dist technical validation each passed 211/211; build produced 133 files (80M); syntax and diff checks passed.

## 2026-08-25 Level 3–4 active-assisted stick mode
- Level 3 and Level 4 setup now offer two explicit bilingual choices: affected-arm active shoulder flexion, or active-assisted shoulder flexion with both hands holding a 1 lb stick. The choice is unavailable at all other levels.
- The selected mode persists from setup through calibration, rules and gameplay, then resets to the conservative active default when a new level/session or Home reset begins. Existing target choices remain unchanged: Level 3 30°/40°/50°/60°; Level 4 60°–180° in 10° steps.
- Assisted mode does not alter tracking identity: controller admission ignores arbitrary arm overrides and continues to use only the therapist-selected anatomical affected shoulder/elbow chain. The unaffected hand is assistance only and is explicitly reported as `unaffectedHandFallback:false`.
- Setup, calibration, spoken trial/training instructions, `render_game_to_text`, controller snapshots and QA state expose the movement mode and selected-arm-only invariant. Copy retains the camera-estimate/not-automatic-FTHUE boundaries.
- Added `tests/assisted-stick-mode.test.mjs` with 6 deterministic regressions for availability, state, wording, selected-arm-only tracking, persistence/reset and preserved targets. Focused tests passed 16/16; full Node suite passed 182/185 with 3 existing skips and 0 failures.
- `tools/checkjs.sh`, `git diff --check` and `scripts/build-dist.sh` passed; final build contains 133 files (80M). Final source and rebuilt-dist technical validation each passed 211/211 (L2 106, L3 20, L4 20, L5 40, L6 25). Build/cache/manifest identifiers are aligned to `v41-20260825-assisted-stick-mode`.
- Browser QA at 1180×820 confirmed the Level 4 assisted choice, selected styling, bilingual tracking warning and no horizontal overflow. Limitation: software tests use synthetic pose/browser inputs; bedside verification is still required for stick handling, occlusion, camera angle, lighting and the participant’s actual movement.

## 2026-08-25 Geometric shoulder-flexion GIF correction
- Replaced the approximate Level 3 and Level 4 pose illustrations with deterministic side-view GIFs generated from a fixed shoulder pivot and explicit shoulder-flexion geometry.
- The visual convention is now clinically legible: 0° is the upper arm vertically beside the trunk, 90° is forward horizontal, and 180° is overhead.
- Level 3 cycles through 0°, 30°, 40°, 50° and 60° and returns to 0°. Level 4 demonstrates 0°, 60°, 90°, 120°, 150° and 180° and returns to 0°.
- The generator is retained at `tools/generate_shoulder_flexion_gifs.py` so the diagrams can be reproduced without AI pose variation.
- Build/cache/manifest identifiers are aligned to `v40-20260825-geometric-shoulder-flexion-gifs`.

## 2026-08-25 Level 2 supported illustration and Level 3 30–60° correction
- The forearm-skateboard illustration is now used only on the FTHUE Level 2 card because the affected forearm is strapped and supported on the tabletop.
- Level 3 now offers 30°, 40°, 50° and 60° camera-estimated shoulder-flexion targets, while preserving deterministic object starts of 0°, 10° or 20°.
- Level 3 and Level 4 use separate illustrations showing the affected arm unsupported and away from the table. Level 4 remains 60°–180° in 10° increments.
- Build/cache/manifest identifiers are aligned to `v39-20260825-level2-supported-level3-30-60`.
- Final source and rebuilt-public technical validation each passed **211/211** (Level 2: 106; Level 3: 20; Level 4: 20; Level 5: 40; Level 6: 25).
- Chrome tablet QA passed at 820×1180 portrait and 1180×820 landscape. Level 2 displayed only the supported forearm-skateboard illustration; Level 3 displayed the unsupported shoulder-flexion illustration and exactly 30°/40°/50°/60° target controls; no browser errors or horizontal overflow were observed.
- The rebuilt `dist/public` preview was redeployed for office-tablet testing.

## 2026-08-21 Chrome tablet update takeover
- **原因**：公開網站已是 v29，但長時間開啟的 Chrome 分頁不會因新 service worker 完成安裝而自動重新載入，所以畫面可繼續執行記憶體內的舊 JavaScript。
- **修正**：頁面現在監聽 `controllerchange`，新 worker 接管後只自動重新載入一次；分頁由背景返回前景或經 back-forward cache 恢復時，亦主動執行更新檢查。
- **強制辨識新 worker**：註冊 URL 加入 v30 build query，並保持 `updateViaCache:"none"`；service-worker cache 升至 `fthue-rehab-v30-20260821-chrome-update-takeover`。

## 2026-08-19 Level 4 巴士拍卡示範動作更新
- 巴士拍卡設定頁及主題卡改用新的合成實景 GIF，清楚示範「屈肘下方起點 → 向前伸肘 → 保持伸肘向外畫弧 → 對準讀卡器拍卡」。
- 最終 GIF 已裁走頭面，只保留肩以下動作、卡及無品牌讀卡器；alt text 明確標示為合成實景示範，不會當作真人臨床證據。

## 2026-08-19 Level 4 即時保齡出波及 45° 外展弧線修正
- **保齡球即時出波**：完成個人化伸肘終點後，只要共享平滑進度出現明確屈肘反向（較 peak 回落至少 0.08，並持續向下），立即釋放保齡球；不再等待幾乎完全返回屈肘起點。細小 endpoint 抖動仍不會誤出波，原有 `returnReady` 保留作後備。
- **外展保持伸肘**：抹窗、洗麻雀及巴士拍卡在外展階段，以個人化 2D 手肘關節角作主要保持訊號。45° 鏡頭下會隨肩外展明顯變形的 `spanRatio/worldSpan` 只在肘角未能於校準中分離時作後備，不再以最差投影訊號錯誤否定有效外展。
- **較短外展幅度**：外展弧線的參與者化最低 scale 由 0.30 調至 0.18、啟動門檻由 0.35 調至 0.28，配合獨立 deadband；同時延長 arc hold 上限，讓慢速 supported tabletop 大圈不會中途失效。
- **回歸保障**：新增「world projection 失真但肘角仍伸直」及「明確開始屈肘即出波」兩項 deterministic tests；cache 更新至 `fthue-rehab-v24-20260819-level4-live-arc-release`。

## 2026-08-19 Level 4 抗抖動、有序弧線相位及遊戲玩法升級
- **訊號 A（伸手／reach）**：在兩姿勢校準的融合進度之上加入抗抖動處理 — 每個訊號 5 格滾動中位數、以校準幅度為基準的離群格拒收、死區、方向確認、隨幅度自適應 EMA、每格最大變化限制，以及屈肘 0／伸直 1 兩端的吸附。反應速度保留：一次順暢伸手（20 格）仍可達到 0.8 以上，快速反向亦即時跟隨。
- **訊號 B（肩外展／弧線）**：新增獨立的側向訊號 `lateral`，以患側方向鏡像計算（右患側向右為外、左患側鏡像），完全不進入 reach 融合，因此畫弧不會令點心物件左右滑動或抖動。弧線期間 reach 會被凍結（`arc-hold`），避免手臂投影變形被誤判為屈肘回收。
- **最終遊戲分類**：直線屈伸 = 茶樓點心、保齡球；先伸直再肩外展畫弧 = 抹窗、洗麻雀、巴士拍卡。三個路徑遊戲共用 `level4PathGateOpen` / `level4MotionPathReady`：必須先達到參與者自己的校準伸直終點，之後才計算方向正確的弧線訊號。
- **有序循環（Category 2）**：屈肘起點 → 伸直至個人終點 → 保持伸直下向外畫弧 → 沿弧線返回 → 屈肘回起點；`cyclePhase / cycleOrdered / cycleCount` 反映次序。若弧線期間手肘明顯屈曲（保留度低於個人校準幅度的 0.45），側向計分會暫停並歸零（`arc-paused-elbow-flexed`），不會誤給分。不要求解剖學上完全伸直。
- **保齡球玩法**：真實感球道透視、會旋轉的保齡球沿球道滾動；撞瓶後以確定性 2D 物理令球瓶倒下及散開，settle 後自動重排。出球仍然必須完成穩定化的「伸直 → 屈肘收手」循環。
- **巴士拍卡**：巴士車廂場景（車窗、吊環扶手、座椅、黃色扶手）加通用非品牌拍卡機（畫面顯示「請拍卡 TAP」／「已付款 PAID」）；有效拍卡時以 Web Audio 播放單一「嘟」聲並顯示簡短成功提示。音效在使用者互動時解鎖，不可用時靜默降級但仍計分。每次有效拍卡只響一次，需回到屈肘起點才重新武裝。
- **示範 GIF**：`img/advanced/level4_bowling_illustrated.gif`、`level4_buspay_illustrated.gif`、`level4_mahjongwash_illustrated.gif` 依遊戲對應顯示（抹窗及點心維持原有 Level 4 前滑 GIF），以精簡 inline figure 顯示於設定頁，不覆蓋遊戲畫面，並隨 `img/` 一併打包及離線預快取。三個新素材均由 PIL 繪圖指令產生，不含真人影像。
- **測試**：`tests/level4-stabilization-arc.test.mjs`（11 項：靜止抖動、單格 landmark 跳動、順暢伸屈不延遲、快速反向、右患側 45° 完整循環、左患側鏡像、弧線期間屈肘暫停、無伸直的純外展不計分、debug 文字、遊戲分類）及 `tests/level4-games-behavior.test.mjs`（7 項：球到瓶及倒瓶狀態、物理可重現、每次有效拍卡只一次「嘟」、無音效降級、GIF 對應與離線打包）。
- **驗證結果**：`tools/checkjs.sh` 全部 OK；`node --test tests/*.mjs` 107 項／104 通過／0 失敗／3 項為原有 skip；Level 4–6 技術驗證 **143/143**（L4 65、L5 40、L6 31），`runtime_errors: []`；`scripts/build-dist.sh` 產生 `dist/public` 119 files。
- **Cache**：service worker 升級至 `fthue-rehab-v22-20260819-level4-safe-gifs`。
- Level 3 及 Level 5–7 邏輯未改動，相關測試與驗證項目全部維持通過。

## 2026-08-19 Level 4 participant-specific two-pose elbow calibration

- **Two-pose capture:** Level 4 no longer infers elbow range from one frame or from lowered thresholds. `level4-elbow-calibration.js` runs an explicit staged capture — framing check, supported flexed/start capture (any available range, not a fixed 90°), then an extended/end capture — each from multiple stable median-filtered samples (`minStableSamples` 3, up to 12, stability window 5).
- **Signal fusion:** each endpoint stores five signals: normalized 2D elbow angle, 2D arm-span ratio `dist(shoulder,wrist)/(upperArm+forearm)`, MediaPipe world/3D span ratio, wrist-to-shoulder radial distance in shoulder-span units, and a depth signal from world Z or image Z. A signal is used only when the two endpoints separate it by at least its minimum (angle 12°, span 0.08, world span 0.08, radial 0.10, depth 0.06); its weight scales with the observed separation times a reliability prior, and supporting signals (radial, depth) are capped at 15% while any primary signal qualifies. Direction is learned from the endpoints, so a signal that decreases with extension still maps flexed to 0.
- **Normalized progress:** the fused value is normalized flexed endpoint = 0 to extended endpoint = 1 regardless of sign, with a 0.12 dead zone, exponential smoothing (alpha 0.55), and hysteresis (engage 0.20/0.06, reach 0.62/0.28, return 0.18, complete 0.94) that stays responsive on iPad.
- **No silent calibration:** if the two poses do not separate any signal, the controller enters a `retry` stage, names the signals that were too similar or unavailable, and shows concise Cantonese/English retry guidance instead of calibrating on noise. Holding only the start pose waits for the extended capture rather than failing.
- **Therapist fallback:** two compact buttons (`記錄屈肘起點 / Mark start`, `記錄伸直終點 / Mark end`) mark the current pose as either endpoint when automatic capture struggles. No extra safety page or verbose text was added.
- **One shared progress for all five games:** ordinary dim-sum transport keeps a fixed carry lane X and vertical Y; wipe-window, bowling, mahjong-wash and bus-pay keep their clinically coherent real-wrist mechanics but take their reach gate and return state from the same normalized progress. Elbow motion is never interpreted as horizontal movement.
- **Diagnostics:** the debug panel and `render_game_to_text` hook now expose calibration stage, raw signals, both endpoints, per-signal separation and selected weights, per-signal and fused progress, depth source, reason, and shoulder-hike warning.
- **Deterministic coverage:** `tests/level4-two-pose-calibration.test.mjs` adds 13 synthetic-pose tests, including a front-facing case where the 2D angle and 2D span are identical between the two poses and only the world/depth signals separate them, reversed signal direction, jitter, missing world landmarks, inadequate separation, manual fallback, shoulder hike, and the five game mappings.
- **Verification:** `bash tools/checkjs.sh` passed (blocks 0–5). `node --test tests/*.mjs` passed 86/89 with 3 pre-existing skips, 0 failures. Level 4–6 technical validation passed **142/142** (Level 4: 64, Level 5: 40, Level 6: 31) with no runtime or console errors. `bash scripts/build-dist.sh` produced `dist/public built: 116 files, 68M` including the new module in the offline precache manifest.
- **Cache:** service worker cache is `fthue-rehab-v20-20260819-level4-two-pose-calibration`.
- **Bedside caveat:** all of the above is synthetic-pose software verification. On the real iPad, confirm framing (device upright on the same table, ~1 m, affected-side front angle), that shoulder, elbow and wrist stay visible over the forearm skateboard, that the participant's available extension produces visible endpoint separation, and re-run calibration if the seating, camera angle or lighting changes. No real-person QA media was created.

## 2026-08-19 Level 4 all-game vertical elbow mapping clarification

- **Shared signal:** Level 4 now excludes screen X from the individualized reach-estimator vector. Its smoothed elbow progress is presented consistently as vertical on-screen forward movement: extension moves up; flexion returns down. A fixed-X vertical guide is visible in all five Level 4 games.
- **Dimsum and ordinary transport:** the unheld selection cursor remains the real affected-wrist position. Pickup locks the item and carry ring to its stable lane X, while `level4Reach.progress` alone controls carried Y.
- **Independent mechanics preserved:** wipe-window and mahjong-wash retain their intrinsic real-wrist paths; bus-pay keeps its real precision cursor; bowling’s ball now visibly rises with extension and lowers with flexion before it can roll, and release requires the reach-return cycle.
- **Deterministic coverage:** technical validation adds one extension/flexion, fixed-X regression assertion for each of dimsum, wipe-window, bowling, mahjong-wash and bus-pay, plus the existing unheld selection and held-item carry-lane checks.
- **Cache and validation:** cache version is `fthue-rehab-v19-20260819-level4-vertical-all-games`. `bash scripts/build-dist.sh` passed (115 files, 68M); `bash tools/checkjs.sh` and `git diff --check` passed; focused Level 4 tests passed 36/36; full tests passed 72/72 with 3 skips; technical validation passed 138/138 (Level 4: 60, Level 5: 40, Level 6: 31).
- **Bedside caveat:** this is synthetic-pose software verification only. Confirm the target front-facing iPad’s framing, illumination, complete shoulder–elbow–wrist visibility, practical extension range, and the readability of the vertical guide with the intended participant. No real-person QA media was created.

## 2026-08-19 Level 4 elbow-controlled transport lane repair

- **Standard Level 4 transport:** the real affected-wrist cursor remains available for selecting an unheld item. On pickup, the game records a stable carry lane (the pickup X when it is target-aligned, otherwise the matching target’s X for replenishment layouts) and moves the held item and visible carry ring only from the smoothed `level4Reach.progress`. Extension moves upward toward the target; flexion returns downward. Raw screen X/Y can no longer make a held standard Level 4 item drift sideways.
- **Scope protection:** Level 3 and Levels 5–7 retain their prior controllers. Level 4 wipe-window and mahjong-wash keep real wrist paths, bowling still consumes reach progress, and bus-pay keeps its precision real-cursor target.
- **Deterministic coverage:** source contracts cover the carry-lane controller and special-game routing. Runtime Level 4–6 validation explicitly checks unheld real-wrist selection, fixed held X across extension/flexion, upward/downward progress mapping, wipe/mahjong paths, bowling progress, and bus precision cursor.
- **Cache:** bumped service worker cache to `fthue-rehab-v18-20260819-level4-elbow-lane` so installed iPads receive the controller repair.
- **Bedside caveat:** verify the chosen carry lane and extension range using the target front-facing iPad, participant seating, lighting, and complete shoulder–elbow–wrist visibility. This automated work uses synthetic pose inputs only and contains no real-person media.

## 2026-08-19 Level 6–7 interaction, layout and navigation repair

- **Clothes-peg:** calibration and runtime now use the same composite hand-aperture score (thumb-to-index and thumb-to-middle observable gaps). A smaller sustained calibrated change enters a press; separate lower exit threshold preserves hysteresis. All relevant copy states that the camera observes visible hand motion only, and does not identify a tool or measure force.
- **Bare three-finger transport:** the stabilized pinch state is now the sole held/reopen source. A raw `isOpenPrep` fluctuation cannot immediately release an item. Bare-pinch transport uses a slightly faster adaptive cursor EMA while carrying, with low-speed jitter filtering retained.
- **Dim sum:** Level 6–7 dim sum and steamer dimensions are 1.5× with viewport caps. iPad layouts use two separated bottom steamers; compact portrait stacks two left-side steamers vertically to avoid the inline camera preview and preserve a clear source-to-target lane.
- **Navigation:** result Home, game Back, safety-pause Home and stop-confirmation Home all use one complete level-selection exit path. It clears safety/rest/stop overlays, timers, tracking/camera state, held-item state and animation work. Safety pause retains both Continue and Stop actions.
- **Deterministic coverage:** added `tests/level67-interactions.test.mjs` for light-press hysteresis, 1.5× layout at iPad landscape/portrait and compact portrait, and safety/result Home cleanup. Updated tracking assertions and cache version (`v17`).
- **Validated:** `bash tools/checkjs.sh`; `git diff --check`; `NODE_PATH=/home/user/node_modules node --test tests/level67-interactions.test.mjs` (5/5); and full `node --test tests/*.mjs` (71 passed, 0 failed, 3 pre-existing skips). Browser visual QA saved in `qa/level67-interactions-ipad-landscape.png`, `qa/level67-interactions-phone-final.png`, and `qa/level67-interactions-safety-home.png`; no page errors observed.
- **Bedside caveat:** thresholds are intentionally easier, but still need confirmation against the target iPad camera angle, lighting, finger visibility and each participant’s available hand-opening range. MediaPipe cannot observe actual peg force or confirm physical tool contact.

## 2026-08-18 Level 4 五款遊戲正式顯示

- Level 4 活動庫預設直接顯示五款獨立遊戲：茶樓飲茶、抹窗擦霧、保齡球、洗麻雀及巴士拍卡，不再只顯示兩款。
- 保留治療師按需要隱藏個別遊戲的設定，但移除「每節最多 2 款」限制。
- 離線快取更新至 v15，避免已安裝 iPad／Android tablet 繼續顯示舊的兩款遊戲選單。

## 2026-08-18 Level 4／5 臨床角色及每節活動選擇

- Level 4 的介面及遊戲目標統一定位為 reach、transport、持續伸肘、側向控制及終點準確度；不把抓握或手指功能列作 Level 4 成功條件。
- Level 5 保留完整的伸手、輕輕合手、搬運及張手放下流程，清楚承接 Level 4 已建立的接近目標及穩定停留能力。
- Level 4 保留五款互補活動：點心、抹窗、保齡球、洗麻雀及巴士拍卡。每節預設只顯示兩款，由治療師選 1–2 款或使用自動輪替，減少選項負擔。
- 修正首次按「自動輪替」仍顯示原本兩款的介面問題；現在每次按下都會切換到下一組活動。
- 回歸測試同步改用 `visibleThemeOrder()` 驗證本節活動，並鎖定最新離線快取版本，避免測試誤報舊版行為。

## 2026-08-18 Level 4 iPad 即時診斷模式

- 網址加入 `?debug=1` 後，只有進入 Level 4 遊戲才在右上角顯示半透明診斷面板；正常遊戲網址不顯示。
- 面板直接讀取現有 `window.render_game_to_text()`，顯示校準、患側肩／肘／腕入鏡、肘角、啟動狀態、前伸、伸肘、總進度、聳肩及抹窗有效動作／清潔度。
- 校準持續 8 秒仍未完成時，畫面短暫提示保持患側肩、手肘及手腕完整入鏡並穩定手臂；只提供診斷，不改動動作門檻或計分。

## 2026-08-18 Level 4 抹窗獨立遊戲分類

- 「抹窗擦霧」是 FTHUE Level 4 活動庫內的一個獨立遊戲，不會取代 Level 4 的茶樓、插花、衣物、啤牌或麻雀遊戲。
- 只有選取 `wipewindow` 活動卡後才會啟動霧面、擦除進度及伸肘畫弧提示；其他 Level 4 活動繼續使用原有拾取及放置流程。
- 抹窗活動只會在 Level 4 顯示，Level 3、5、6–7 不會出現該入口。

## 2026-08-18 點心移位及舊版快取修正

- 修正普通點心在目標外放手後強制彈回出生位置的錯誤；現在點心及動物均可移到最近的安全空白位，並避開目標、提示區、畫面邊界及其他物件。
- 空白位放手被記錄為成功放手及 `drop_parked`，不再錯誤計入 premature release 或 pinch maintenance failure。
- 點心圖像再縮小，減少遮擋目標及患肢畫面。
- 離線 PWA 快取更新至 v7，service worker 註冊時略過 HTTP cache 並主動檢查更新，避免 iPad 長期停留在舊版。

## 2026-08-18 Level 4 真實影片：漂移、提早完成及屈肘返回

- 根據 27.6 秒真實 iPad 遊戲影片，Level 4 舊控制器會被細小角度雜訊啟動，而且目標重疊判定可在手肘未接近伸直時提早放下點心。
- 手肘角度改為 5 幀中位數平滑；必須比起點增加至少 6° 並連續確認 3 幀，點心才開始向上，避免靜止時自行漂移。
- 點心上下位置改由同一條平滑手肘角度尺度直接控制：伸肘向上，屈肘沿原路向下；鏡頭深度只保留作輔助資料，不再主導正式遊戲位置。
- Level 4 只有在接近預計伸直終點、控制進度至少 94% 時才可在目標放下；未達門檻會顯示「繼續伸直手肘」。
- 離線 PWA 快取版本更新至 v5，避免 iPad 繼續載入舊控制器。

## 2026-08-18 Level 4 同枱相機距離實測

- 真實 iPad 測試確認：iPad 與 forearm skateboard 可放在同一張枱，iPad 垂直面向病人；病人與鏡頭距離約 1 米時，可同時拍到患側手指、手肘及手臂。
- Level 4 入鏡不足提示已精簡為「iPad 同枱直放 · 約 1 米」及「患側肩・手肘・手腕全部入鏡」，取代容易令人誤解的「鏡頭向下／拉遠」。
- 離線 PWA 快取版本已更新，確保已安裝裝置取得新提示。

## 2026-08-17 Level 6–7 三種獨立玩法

- Level 6–7 設定新增三個獨立玩法：空手（三指）、夾仔及筷子；選擇後會切換各自校準、提示及遊戲偵測路徑，不再共用同一個輕捏門檻。
- 空手模式以拇指、食指及中指的平均 aperture 判定三指輕捏與重新張開；夾仔模式以可見手部開合估算按下及放鬆；筷子模式以食指尖方向游標在物件及目標上停留完成拿取與放下。
- 研究模式按「無工具／夾仔／筷子」自動套用相同玩法，QA 狀態亦輸出 `toolMode` 及對應 `gameType`。
- 限制：單鏡頭不會辨認實體夾仔或筷子，亦不量度夾力。夾仔模式只觀察手部開合；筷子模式只追蹤指尖方向及停留。

## 2026-08-17 Level 4 個人化方向及 Level 6–7 輕捏修正

- Level 4 不再假設直立 iPad 的固定 X／Y 方向代表向前。完成起始校準後，系統會由患者第一次合資格的「肩屈曲配合肘伸直」動作，學習該裝置、座位及滑板角度下的實際向前方向，再把相反方向視為返回。
- 個人化方向同時使用患腕相對患肩的畫面 X、Y、深度 Z 及肩寬標準化距離，因此側坐、斜放滑板或鏡頭輕微偏角時仍可回應；單純抬肩或只有肩部位移不會令點心上移。
- Level 6–7 修正輕捏校準錯誤：舊程式曾強制假設至少 0.12 的張合差距，可能把重新張開門檻設得高過患者實際可達幅度。新門檻完全按當次張開與輕捏中位數計算，最小有效變化為 0.035 或張開值的 5.5%，不要求指尖完全碰合。
- iPad 1180×820 合成動作驗證：Level 4 前伸進度由 0 升至 0.999，返回起點後降至 0.000004；肩部位移但沒有肘伸直時維持 0，患側聳肩時鎖住並顯示「患側聳肩 · 請治療師即時糾正」。輕捏 ratio 0.50 判定為捏取，0.70 可放開，0.76 判定為重新張開。
- 畫面沒有水平或垂直溢出；完整 Node 測試 45 passed、0 failed、3 skipped，Level 4–6 技術驗證 121/121。
- 待床邊確認：需用同一部直立 iPad、同一座位及滑板角度完成首次方向學習。患者肩、肘、腕及手指必須持續入鏡；真實衣物遮擋、低光及指尖重疊仍可能影響 MediaPipe。

## 2026-08-17 Level 4 真實裝置校準及正式遊戲動作修正

- 找到正式遊戲無反應的主因：舊校準只接受肘角 50–135°，病人若起始手肘已較伸直，系統會每幀清空樣本，導致測試頁看得到動作但正式遊戲永遠未完成校準。
- Level 4 現接受 25–178° 的有效起始姿勢並以 10 幀中位數校準；起始肘角大於或等於 138° 時，使用「維持伸直」而非強迫再增加肘伸角度。
- 上移仍須先確認肩向前伸展配合主動肘伸直，或配合已伸直並維持的手肘；回程須偵測向後返回及肘屈曲。單純肩部移動不會啟動，患側聳肩時物件維持原位並提示治療師。
- iPad 1180×820 合成姿勢實測：90°起始及約175°起始均成功校準，向前時 progress 由 0 升至 0.993，回程降至 0.001；肩前移但沒有肘伸直時 progress 維持 0，聳肩時 progress 維持 0。無 runtime／console error，畫面無水平或垂直溢出。
- 回歸結果：完整 Node 測試 86 passed、0 failed、3 skipped；Level 4–6 技術驗證 121/121。
- 待床邊確認：同一部直立 iPad 重新試 5 次向前／返回。演算法現已覆蓋兩種常見起始肘位，但真實鏡頭角度、衣物遮擋及患者可動幅度仍須以目標裝置確認。

## 2026-08-17 Level 3 主題拾放及 Level 4 正式遊戲追蹤修正

- Level 4 測試頁與正式遊戲的偵測路徑已統一：正式遊戲在 Level 3–4 只執行 Pose Landmarker，不再每幀同時執行 Hand Landmarker，降低 iPad CPU 負荷及追蹤延遲。
- Level 4 上移必須同時具備肩向前伸展及肘伸直；向前距離綜合腕點相對肩膀的垂直、深度及肩寬標準化半徑變化，改善側坐及斜向滑板視角下單靠畫面 Y 軸偵測不到的問題。回程的肩伸展配合肘屈曲會令點心向下。
- Level 4 肩聳時仍會停止物件移動並提示治療師，不會把肩膀抬高當成向前滑動。
- Level 3 的點心、收衫、啤牌、麻雀及插花全部改用同一個標準化桌面引擎：中央停留拾取、向患側外滑、在目標停留放下。Level 4–7 的進階主題玩法維持不變。
- 回歸結果：完整 Node 測試 85 passed、0 failed、3 skipped；Level 4–6 技術驗證 121/121；iPad 1180×820 瀏覽器合成動作實測 Level 3 五個主題均完成拾取及正確放下，0 runtime／console error。
- 待床邊確認：以同一部直立 iPad、完整拍到患側肩–肘–腕，實測 Level 4 向前及返回各 5 次。如仍有漏判，只調整個人校準與幅度門檻，不改變「肩屈曲＋肘伸直上移／肩伸展＋肘屈曲下移」的複合動作規則。

## 2026-08-16 方向偵測及動作示範更新

- Level 3 首次外滑會先按實際鏡頭方向完成左右綁定，不會在校正前被「向內偏移」提示錯誤攔截；鏡像方向、自動綁定及完整動作循環測試通過。
- 蛋炒飯活動只供 FTHUE Level 6–7 選擇；Level 4 及 Level 5 活動庫不再顯示或接受蛋炒飯入口。
- 蛋炒飯 12 個動作指令均在右上角同步顯示獨立手部動作 GIF；示範與指令卡、跳過按鈕及下方目標區互不重疊。
- iPad 1024×768 及 768×1024 視覺 QA 通過，無 console／runtime error；Level 4–6 技術驗證 120/120、Level 3 39/39。

## 2026-08-16 Level 4 側坐及患側旁枱修正

- Level 4 教學圖改為病人側坐，桌面只放在患側旁邊，不橫跨病人正前方。
- 起始姿勢顯示患側肘屈曲約 90°，前臂承托於 forearm-based skateboard；大紅箭嘴顯示沿側枱向前及返回。
- 紅箭嘴移至枱面上方的白色空間，並按滑板透視改為輕微斜向；加粗及提高不透明度，確保縮細卡片仍清楚可見。
- 卡片及詳情文字同步標明向前滑時結合輕微肩外展、肩屈曲及肘伸直；動畫不合成手臂位移，以免出現手臂離開滑板或錯誤關節姿勢。

## 2026-08-16 統一模式、研究回傳及離線安裝

- 四個 FTHUE 分級入口統一為「試玩」及「訓練」；不再分治療師／病人。試玩保留相機追蹤及遊戲但不錄影、不顯示治療師姿勢提醒；訓練會本機錄影並保留人工代償記錄。
- 遊戲返回研究表格時，會傳回 pre/post FTHUE、錄影狀態／大小／格式、追蹤失敗、持握逾時、放手延遲，以及治療師確認的聳肩、軀幹傾斜、手指收緊和疼痛次數。
- 同時傳回 single-task／dual-task 的 motor correct placements/min 及 cognitive accuracy 原始值，研究表格按既定公式計算 DTC；基準為零或缺失時顯示不可計算並保留原始數據。
- 新增可安裝 PWA 外殼、離線頁、本機 MediaPipe bundle／WASM／模型及完整預快取清單。首次有網絡載入後，公開的 Level 3–7 試玩／訓練可在同一裝置離線開啟；受保護研究工作區不會打包進公開離線快取。
- 訓練／研究錄影先把相機畫面頂部 30% 裁走，再由 Canvas 串流交給 MediaRecorder；影片只保留肩膀以下的上肢與軀幹區域。若瀏覽器不支援安全裁剪，系統寧願停用錄影，不會退回錄製完整頭部畫面。

## 2026-08-16 每級治療師／病人試玩模式

- Level 3、4、5、6–7 主頁卡各新增「治療師試玩」及「病人試玩」。
- 試玩模式在遊戲畫面顯示單一「試玩模式 · 不錄影」標示，程式不會建立 MediaRecorder、結果頁不會出現回看或下載。
- Level 4–6 活動選擇頁會顯示目前是「治療師試玩／病人試玩 · 不錄影」；Level 3 獨立頁在頁首顯示同等標示。
- 原有 Level 主按鈕及研究流程維持正式模式；只有新試玩入口停用錄影。
- Level 3 動作文字已修正為「肩外展向患側外滑；手肘按能力保持或逐步伸直，身體保持正中」；肩外旋並非指定訓練方向，所有可見的「外旋／內旋」動作描述已移除。
- 由主頁進入 Level 3 會直接略過重複的安全確認頁，但遊戲內停止準則及安全提示保留。
- 最終 QA：Level 3 35/35、Level 4–6 120/120、UI／追蹤回歸 21/21；兩段 inline JavaScript 均通過語法檢查。390×844 的 8 個試玩按鈕均為 48px 高，無橫向溢出；治療師 Level 3 及病人 Level 6–7 試玩標示、無錄影流程均以正常點擊驗證。

## 2026-08-16 明亮相機背景及本機動作影片

- 遊戲畫面改用全亮度、鏡像的 live camera 作背景，Canvas 保持透明，治療師可在遊戲期間直接觀察患者。
- 每節遊戲開始時自動以現有相機串流錄製無聲影片；沒有錄音、沒有自動上傳、沒有 browser storage。
- 結果頁提供即時回看、下載／儲存及刪除。iPad 優先開啟系統分享面板以「儲存到檔案」；Android／其他瀏覽器使用標準下載。
- 檔名只使用匿名 Participant ID（如有）、FTHUE Level 及 ISO 時間；下載後的保留、轉移及刪除須依研究方案與機構私隱要求處理。
- 錄影片段在頁面記憶體內以約 650 kbps 暫存；離開或重新整理頁面會撤銷暫存 URL。正式 pilot 前仍須以目標 iPad／Android tablet 測試 15 分鐘錄影的記憶體、格式及「儲存到檔案」流程。

## 2026-08-16 FTHUE Level 3–7 最終動作定義

- Level 3 統一為「雙手外側滑動」：雙手及前臂放在檯面毛巾上，由好手帶動患手向患側外滑；毛巾跟手，身體保持正中。
- Level 4 統一為「患手向前滑動」：患手放在離身約 10–15 cm 的檯面滑板上向前滑；清空桌面、避免聳肩。
- Level 5 統一為「患手握放練習」：手臂離桌，伸手、輕輕合手、張手；維持空手模擬及個人化 release calibration。病人提示不使用「握拳／握緊」，以免鼓勵過度用力。
- Level 6–7 統一為「患手捏放練習」：手臂離桌，伸手、手指輕捏、張開手指；提供三種可選玩法：頭三隻手指空手捏放、衫夾、筷子。鏡頭只追蹤可見的手指動作與位置，不量度捏力。
- 主頁卡、必讀安全提示、遊戲內 level 名稱及 action label 已同步；新增跨 iPhone／iPad 的用語一致性回歸測試。
- Level 3–4 教學 GIF 改為同一套虛構職業治療師卡通風格。Level 3 顯示好手疊在患手上、雙前臂置於毛巾及水平外滑方向；Level 4 顯示藍色 forearm-based skateboard（前臂托、三條固定帶）及直線向前方向。為避免生成影片出現軀幹側彎、彎曲路徑或肢體變形，最終 GIF 固定正確姿勢，只以非遮擋式動態箭嘴提示方向。
- QA：inline JavaScript syntax 通過；Level 3 共 31/31；Level 4–6 共 120/120；版面及用語測試 8/8。iPad 1180×820 與手機 390×844 均沒有水平溢出；Level 3 安全提示、確認框及繼續按鈕沒有重疊。

## 用戶原始需求（廣東話原文，第一次）

> 啱啱俾咗我屋企人玩，佢哋覺得有啲悶，覺得個concert係OK但係啲遊戲有啲單一，可唔可以將個點心遊戲只係變成其中一個遊戲例如一打開個網頁就會變成係兩個選項：FTHUE level 4-5(加埋現有嘅標注 e.g. 適合…) 同埋FTHUE level 6-7(加埋現有嘅標注)，然後撳入去先至會有仁濟茶樓而家嘅點心遊戲。然後我想加嘅遊戲係麻雀、啤牌、煮飯、插花、收衫/晾衫 （都係配對遊戲）

## 用戶最新需求（本次修改，逐項照錄）

### A. 活動要有真正玩法（不再只是配對）

1. **煮飯** = 模擬完成一碟蛋炒飯，一次只做一個引導步驟，大字指示 + 廣東話 TTS + 進度 1/12。步驟順序固定：
   `準備食材：現在將隔夜冷飯完全抓鬆 → 將雞蛋打散 → 將雞蛋液拌入白飯中（讓每一粒米飯都裹上蛋液） → 現在洗青蔥 → 切蔥變成蔥花 → 現在開火熱鍋 → 落油 → 倒入有蛋液的白飯 → 落鹽 → 落蔥花 → 熄火 → 上碟`
   每步必須偵測到相應動作才可前進；加入 MediaPipe **Pose Landmarker**（肩／肘／腕）同時保留 Hand Landmarker；以手部方向（腕／食指／小指／拇指）＋肘腕向量**估算**前臂旋前／旋後，並明確標示為螢幕訓練估算、非醫學量度。每步動作目標：抓鬆飯 3 次握放、打蛋 3 次手腕畫圈、拌飯 4 次旋前旋後交替、洗蔥 3 次手肘屈伸、切蔥 5 下垂直手腕控制、熱鍋肩膀前伸並停 1.5 秒、落油手腕傾斜停住、倒飯前臂傾倒再轉回、落鹽 4 下輕抖、落蔥花捏起放入鍋、熄火伸手去大型爐頭旋鈕停留、上碟 3 次由鍋舀到碟。需要即時動作回饋、次數、肩–肘–腕小骨架、步驟成功提示、治療師「跳過此步」按鈕、以及無相機 QA 模擬。保留 FTHUE 對應：Level 4–5 用握放、門檻較闊；Level 6–7 用較精細手部動作門檻。
2. **麻雀** = 簡化香港式挑戰，加上番數與和牌牌型解釋，並且**（最新加強要求）**：
   - 每局不同牌型 + 候選牌池，病人要自己「拼」出一手有效和牌，不再只係固定一隻聽牌。
   - 有時有多條和牌路線、手牌大小／番數不同；觀察與選擇可以追求更大／更高分的糊。
   - 每次完成即時顯示所拼成的完整牌／牌型名稱、番數、強烈視覺慶祝、廣東話正面回饋，再鼓勵下一局。
   - 用可重現／生成式但**永遠有效**的牌局集，不假裝係完整官方規則引擎，計分標明簡化。
   - 參考用戶提供的 17 張麻雀圖片（花糊、平糊／門清／自摸、混一色、對對糊、小三元、小四喜、清一色、字一色、十三么、大三元、大四喜、十八羅漢、刻刻糊）：實作策展組合，並以 **細糊 / 中糊 / 大糊 / 上限糊** 作獎勵級別；每局提供 2–4 個候選牌組，盡量有多於一條有效路線、番數不同；獎勵畫面必須顯示完成的牌、牌型名稱、總番數、下一個目標進度。
3. **啤牌** = 花色收集：場上多張真實牌面，指定花色，收集夠數即得分、清場、換新花色。升級：Tier 1 收 3 張 → Tier 2 收 4 張（干擾更多）→ Tier 3 收 5 張（牌更多）→ Tier 4 限時獎勵回合。
4. **收衫** = 顏色分類：真實透明衣物 PNG（襪、短褲、背心、外套、T恤、長褲）＋ 3–4 個真實顏色衫籃，把衣物搬去同色籃。升級：顏色 2→3→4、衣物數量／款式增加、顏色提示逐步減弱，但保留超大目標及顏色文字標籤（不單靠顏色）。
5. **插花** = 自由創作、刻意最簡單、不計分：多款寫實透明花材 + 長葉，自由擺放／旋轉／縮放插入花瓶。Level 4–5 握放；Level 6–7 停留／捏取。提供 Undo / Clear / Finish。完成後開留念畫面（可打名 + 手寫簽名），用最終 canvas 下載 PNG（不用外部截圖服務），匯出必須包含花瓶、作品、名字／簽名、日期及「仁濟上肢復康訓練」頁腳。名字只留在當前頁面記憶，不作儲存。

### B. 全站正向強化系統（所有遊戲）

即時視覺獎勵、慶祝音效／廣東話語音、具名成就與分數、下一階段解鎖進度、鼓勵繼續動的提示；語氣為成人尊重式，避免兒語。

### C. 資產

麻雀、啤牌、煮飯、插花、收衫的程式化卡通刺激物，改為透明背景寫實 PNG（與現有動物／點心剪影一致），存放於 `img/advanced/`。麻雀／啤牌可程式化繪製為有立體感的牌面（花色必須準確、易讀）。

### D. 發佈要求（最新）

保留舊「仁濟茶樓」現有連結不變：**本次不部署、不發佈**；主 agent 會把完成的專案複製到新目錄、開新的獨立發佈 URL，不更新原有 site_id。

---

## 本次完成內容

### 1. 資產（`img/advanced/`，共 50 個檔案、約 1.2MB）

| 來源 | 內容 |
|---|---|
| GPT Image 1.5（`background: transparent`）6 張 2×2 嚴格排版 contact sheet | 煮飯：冷飯碗、雞蛋、青蔥、油瓶、蛋液碗、蔥花、白碟、鹽碟、炒鍋、蛋炒飯、爐頭旋鈕、砧板刀；花材：玫瑰、菊花、太陽花、非洲菊、鬱金香、百合、長葉、尤加利葉；衣物：T恤、襪、短褲、背心、長褲、外套、衫籃、玻璃花瓶（全部純白，方便上色） |
| Python/PIL 後處理 | 依象限切割 → alpha 清邊（<8 alpha 歸零）→ 裁邊 → 最長邊 300px → ImageMagick 192 色量化。已逐個檢查透明度百分比 |
| 顏色變體 | 白色衣物／衫籃以 multiply 上色，得紅／藍／黃／綠共 28 個變體（保留布料陰影質感） |
| 程式化 atlas | `mahjong_atlas.png`（9×4 格，筒／索／萬 1–9 + 東南西北中發白，象牙色立體斜邊、藍／綠／紅點）、`cards_atlas.png`（13×4 格，A–K × ♠♥♦♣，角位點數＋倒轉重複＋中央大花色） |

工具：`tools/build_assets.py`、`tools/build_tiles.py`（可重現）。

### 2. 玩法（五個各自獨立的遊戲模組）

- 進階活動改由 `advInit / advUpdate / advRender / advTeardown` 調度，與原有點心配對引擎並行；沿用同一 webcam、cursor、EMA 平滑、stillness、暫停、計時、結果頁。
- **選取／搬運引擎**：`picker`（點選：Level 4–5 握拳觸發、Level 6–7 停留 dwell）、`carrier`（搬運：抓起→跟隨→放下，握放模式有 400ms release dwell）。
- **煮飯**：12 步資料表（動作類型、次數、廣東話 TTS、道具圖），偵測器包括握放循環、手腕畫圈（角度累積 2π）、旋前／旋後交替（手掌橫軸對前臂向量的相對角，**標明估算**）、手肘屈伸（Pose 肩–肘–腕夾角）、垂直切擊、肩膀前伸並停留、手腕傾斜停留、傾倒再轉回、輕抖、捏放入鍋、爐頭旋鈕停留、鍋→碟舀取往返。畫面有真實炒鍋／碟／爐頭旋鈕、12 步進度圓點、右上肩–肘–腕小骨架與角度、即時 metric 文字、治療師「跳過此步」。門檻表 `COOK_TH`（Level 4–5 較闊 / Level 6–7 較細）。
- **麻雀 · 拼牌挑戰**：內建**真正的和牌驗證器**（遞歸拆解 4 組 + 1 眼）及簡化番數計分（清一色 7、混一色 3、字一色 10、大三元 10、小三元 5、大四喜 10、小四喜 6、對對糊 3、平糊 1、雞糊 1，總番上限 13）。8 個策展牌局（base 9–12 隻 + 2–4 個候選牌組，含互斥標籤處理牌張供應），每局枚舉出的路線經 QA 驗證**全部有效**；多數牌局有 2–3 種不同番數路線。和牌後全螢幕慶祝：綠檯分組顯示（順子／刻子／眼括號）、牌型名稱、番數、獎勵級別（細／中／大／上限糊）、連勝、累積番數、下一個目標進度、廣東話回饋，並提示「如果揀 X 可以做到 Y（更高番）」的教學訊息。另有「退回上一組」、「換一局」、超過 14 隻的保護提示。
- **啤牌 · 花色收集**：4 個 Tier（3/4/5/5 張，8→11→14 張場面，Tier 4 加限時雙倍分獎勵段），完成一輪換新花色、升級有 banner；錯花色扣分並語音提示正確花色；連續正確 combo 追蹤。
- **收衫 · 顏色分類**：2→3→4 色、衣物 4→7 件、款式 3→6 款、顏色提示強度 4 級遞減，但顏色文字標籤永遠保留；放錯籃衣物返回原位並語音說明。
- **插花 · 自由創作**：8 款花材兩欄排列、花瓶、旋轉／放大／縮小／復原／清除／完成；插入花瓶時按 x 偏移自動傾斜。完成後留念畫面：預覽 canvas（1000×1300）、名字輸入（最多 12 字、只在記憶中）、pointer 事件手寫簽名、下載 PNG（`canvas.toDataURL` + `<a download>`），匯出含花瓶、花束、名字、簽名、日期及「仁濟上肢復康訓練」頁腳。

### 3. 正向強化系統（共用）

`rewardSmall()`：具名成就 toast + canvas confetti / 光環粒子 + 音效 + 選擇性廣東話鼓勵（成人語氣，`ENCOURAGE` 輪播）+ 下一階段進度文字。
`rewardBig()`：全螢幕慶祝（級別／標題／牌型或成就／自繪 canvas／進度條／繼續按鈕／掌聲＋TTS）。
已套用到：麻雀（每次和牌）、啤牌（每張＋每輪＋升級）、收衫（每件＋升級）、煮飯（每步＋每個 rep＋整道菜完成）、插花（每枝＋作品完成）、以及原有點心配對（`dimsumReward()`，每次配對成功顯示「配對成功 ×N」及距離下一階段次數）。

### 4. 技術 / 安全

- Pose Landmarker 使用相同 `@mediapipe/tasks-vision@0.10.14` CDN 與 `pose_landmarker_lite.task`；hand / pose 各自維持單調遞增時間戳（`nextTs('hand' | 'pose')`），避免重複 `detectForVideo` timestamp；pose 每兩幀執行一次。
- 校準畫面就開始預載 pose 模型（約 5.8MB）；載入中顯示「正在載入姿勢追蹤…」，成功顯示「姿勢追蹤已啟用」，失敗顯示「已轉為手部動作練習：追蹤有限」並可用「跳過此步」，**不阻塞其他活動**。
- 無姿勢追蹤時，手肘步驟改以手部上下大幅移動代替、伸手步驟改以伸手到炒鍋代替，畫面明示追蹤有限。
- 全部文案標明：前臂旋前／旋後屬螢幕訓練估算，非醫學量度；煮飯屬虛擬練習；麻雀番數屬簡化訓練計分，非官方規則裁判。
- 沒有 localStorage / sessionStorage / cookies；名字與簽名只存在記憶體。TTS 全部保留。

### 5. QA hooks（deterministic）

`window.render_game_to_text()` 加入 `advTextState()`（各遊戲狀態、座標、獎勵記錄）。
`window.__qa` 新增：
`adv.{state, game, rewardOpen, closeReward, pickAt, carryTo}`、
`cook.{step, simulate, completeStep, skip, runAll, forcePose, posePing}`（`simulate` 以合成手部 21 點／姿勢 33 點真實觸發偵測器）、
`mj.{state, pick, pickTiles, pickAtGroup, round, evaluate, verifyAll}`、
`cards.{state, pickCorrect, pickWrong, clearBoard}`、
`laundry.{state, sortOne, sortMany}`、
`flowers.{state, placeOne, rotate, scaleUp, scaleDown, undo, finish, setName, signStroke, exportPNG}`。
輪次轉場改用虛擬時鐘（`cards.pendingBoardAt`、`cook.announceAt`），不再依賴 `setTimeout`，確保可重現。

---

## 測試結果（Playwright，1280×900 / 1194×834 iPad 橫向 / 390×844）

- **inline JS 語法**：兩個 script block 全部 `node --check` 通過（`tools/checkjs.sh`）。
- **麻雀牌局驗證**（`__qa.mj.verifyAll()`）：8 局、共 27 條枚舉路線，**全部有效**（validRoutes = totalRoutes）；番數分布 1/3/7、1/3、1/3、1/5、10/13、3/9/13、6/10、3/4/8 → 多路線且番數不同。
- **麻雀實玩**（虛擬手部點選）：8 局全部和牌，獎勵級別覆蓋 上限糊 ×3、大糊 ×2、中糊 ×3，另單獨驗到 細糊 ×1；累積 57 番；顯示牌型分組、番數、連勝、下一目標；未取最高番時出現「觀察一下…可以做到更高番」教學提示；超過 14 隻有保護提示；「退回上一組」按鈕由 12 隻退回 9 隻。
- **煮飯**：Level 4–5 及 Level 6–7 均以合成動作**真實觸發全部 12 步**（無強制跳步），最後彈出「蛋炒飯完成！12 / 12」慶祝畫面；治療師「跳過此步」按鈕實測有效並顯示提示；`forcePose(false)` 時顯示「姿勢追蹤未啟用」並仍可完成。
- **真實相機路徑**（Chromium fake camera）：hand + pose 同時執行 40 秒以上、無 console／page error；`posePing(8)` 8 次呼叫全部無異常（假鏡頭無人所以 0 landmarks）→ 確認無時間戳衝突。模型下載狀態：`hand_landmarker.task` 200 (7.8MB)、`pose_landmarker_lite.task` 200 (5.8MB)；在無 GPU 的 headless 沙盒中 pose 初始化約 40 秒，實機（iPad GPU）會快得多。
- **啤牌**：連續 8 輪清場，Tier 1→2→3→4 升級 banner 全部出現（收 3→4→5 張、8→11→14 張場面、Tier 4 限時雙倍），換新花色正常，錯花色 combo 歸零。
- **收衫**：14 件連續分類，Tier 1→4 升級（顏色 2→3→4、件數 4→7、cue 1→4）三個 banner 全部出現；放錯籃 wrong+1 且衣物返回原位；Level 6–7 停留模式亦可完成。
- **插花**：8 款花材全部可見並可插入（桌面／iPad／手機三種尺寸），旋轉／放大／縮小／復原正常；留念畫面打名「陳女士 / 王先生」、合成簽名筆劃、匯出 dataURL 長度 636,962 / 687,714 bytes（非空、`data:image/png;base64,` 前綴），Playwright 收到 download 事件。
- **點心（回歸）**：原有握放配對流程正常（score 10、correct 1、補回物件），新獎勵 toast 顯示「配對成功 ×1 · 得分 10 · 再 4 次到下一階段」；由進階活動切回點心時進階 UI 會清走（已修 bug）。
- **導覽**：level → library（六張卡描述已更新為各自玩法）→ settings（標題／context 顯示「麻雀 · 拼牌挑戰 · 停留夾取」）→ rules（每個活動有專屬規則文字＋TTS）→ game → result 全部正常。
- **標準遊戲測試 client**：`web_game_playwright_client.js` 執行成功，輸出於 `qa/gameclient/`（shot-0..2.png、state-0..2.json）。
- **截圖**（存於 `qa/`）：`adv_mj_board_desktop / adv_mj_reward_desktop / adv_mj_tier_limit / adv_cook_step3_desktop / adv_cook_done_desktop / adv_cook_reward_desktop / adv_cards_desktop / adv_laundry_desktop / adv_flowers_desktop / adv_flowers_keepsake_desktop / ipad_*（6 個活動）/ m2_*（5 個活動手機版）/ camera_calib / camera_cooking / camera_cooking_pose / assets_preview / prev_mahjong / prev_cards`。
- 已逐張檢視截圖並修正：麻雀手牌被面板遮擋（下移至 0.48ch）、分數列位置、窄螢幕元素被面板遮擋（卡牌／衣物／花材起始 y 依 `advNarrow()` 下移）、花材由單欄改雙欄（8 款全部在畫面內）、留念畫面簽名與頁腳重疊、toast 由頂部移到底部避開 HUD、390px HUD 字級縮小。

## 限制

- 沙盒無 `apply_patch` 工具；所有手動修改以精確字串替換（`tools/patch_integrate.py` 及後續 Python 腳本）完成，每步都有 `node --check` 驗證。
- 前臂旋前／旋後、肩膀前伸距離只是由 2D landmarks 估算，**不能作臨床運動學量度**；介面已明示。
- 沙盒無真人鏡頭：肩–肘–腕骨架 overlay 與 pose 驅動的步驟（洗蔥、熱鍋）以合成 landmarks 驗證邏輯，未能用真人影像驗證偵測靈敏度；建議治療師實機調整 `COOK_TH` 門檻。
- 麻雀為策展牌局 + 真驗證器：所有設計路線皆有效，因此「未能和牌」自動退回只是保護機制（正常玩法不會遇到死局）；並非完整官方規則引擎（無吃／碰／花牌／十三么等特殊牌型判定）。
- 未部署／未發佈（依指示）：主 agent 會複製到新目錄並開新的獨立 URL，原有 仁濟茶樓 site_id 不變。

---

## 2026-08-10 Neuroscience Research Mode v5.0.0

- Pilot Study 訓練節改為先由治療師按當日 FTHUE Level 4–7 篩選，再讓患者自行選擇五個動作需求相近的情境：插花、茶樓飲茶、衣物分類、啤牌及麻雀；煮飯不納入研究訓練。
- T0、T1 及可選出院前追蹤評估固定使用「茶樓飲茶」，避免不同遊戲刺激影響前後比較。
- 組別統一為「主動動作對照組」及「遊戲介入組」：前者記錄兩項各 15 分鐘傳統上肢動作活動；後者記錄一項 15 分鐘傳統活動加一節 15 分鐘遊戲。額外活動只在患者可耐受時記錄。
- 加入中英文 Neuroscience Framework，清楚連結 motor learning、speed–accuracy control、cognitive-motor interference、movement variability 及 behavioural mechanism chain；明示沒有 EEG、fMRI 或 TMS 時不能直接聲稱神經可塑性。
- 研究 CSV 新增螢幕對角線標準化準確度及路徑、完成時間標準差與變異係數，並保留正確／錯誤放置、grasp／pinch／release、追蹤中斷、認知正確率及反應時間等指標。
- 修正啤牌、衣物分類及插花的結果計數，讓成功、嘗試及錯誤事件可納入研究摘要。

### 最終 QA

- `tools/checkjs.sh` 兩個 inline JavaScript block 通過，`git diff --check` 通過。
- 標準 `web_game_playwright_client.js` 回歸測試成功，兩輪均進入研究模式並輸出可讀狀態。
- 桌面 1440px、iPad 橫向 1180×820 及手機直向 390×844 完成視覺及水平溢出檢查；五個研究情境全部可選，煮飯未出現。
- T0 評估只顯示已鎖定的「茶樓飲茶」；中文／英文切換及 Neuroscience Framework 內容均可正常顯示。
- 沒有 console error、重複元素 ID，亦沒有 localStorage、sessionStorage 或 IndexedDB。

### 研究限制

- 這些數據支援可行性、接受程度、task-specific motor learning、movement control 及 cognitive-motor interference 的探索性分析，但不能單獨證明皮質重組或神經可塑性。
- MediaPipe 指標屬 2D webcam-based movement estimates；正式收數據前仍須以目標中風長者完成 usability run，鎖定鏡頭距離、光線、門檻及研究版本。

---

## 2026-08-08 試玩回饋修訂

- 規則頁改為進入後自動播放廣東話，播放完畢自動開始；只保留「跳過規則，立即開始」，移除「讀出規則」及遊戲內喇叭按鈕。
- 大獎勵／升級畫面移除所有「繼續下一局／下一輪」按鈕，預設 4.2 秒後自動繼續；炒飯完成畫面停留 6.5 秒後自動關閉。
- 連續錯誤提示同樣改為讀完後自動恢復遊戲，不再要求病人按「繼續」。
- 進階提示面板縮短並設為不攔截遊戲操作；手機面板約 101–159px 高，遊戲物件由畫面 34% 以下開始；重複的姿勢追蹤技術浮層隱藏，避免遮住物件。
- 移除煮飯、麻雀、啤牌及收衫面板內的「再讀一次／讀出提示」按鈕；煮飯只保留「跳過這一步」，不再使用「治療師」字眼。
- 炒飯動作加入 1.4 秒準備期、每次計數 700ms 冷卻，以及更高幅度門檻。旋前／旋後及傾倒必須完成「中立位停留 → 達到幅度 → 返回中立位停留」才計一次，未返回不計數。
- 炒飯每完成一步會暫停偵測 2.8 秒，顯示相應的實物成果圖；炒鍋內及上碟後會持續顯示蛋炒飯。
- QA：`probePronateCycle()` 驗證到達旋轉幅度但未返回時為 0 次，返回中立位後才為 1 次；12 步合成動作全部真實通過，完成畫面會自動關閉。啤牌及收衫手機面板無朗讀按鈕、無遮擋；升級畫面無繼續按鈕並自動進入下一輪。

---

## 2026-08-08 握放門檻及長者視覺修訂

- Level 4–5 改為完整動作循環：「張手準備至少 420ms → 在同一物件上持續握拳至少 480ms → 拿起 → 持續張手至少 620ms → 放下」。靠近物件、短暫握拳或手部追蹤中斷都不會自行拿起／放下。
- 握拳分類收緊：一般抓握至少要偵測到兩隻手指彎曲；完整抓握至少三隻，降低未真正 grasp 已拿取的情況。
- 啤牌每頁限制 4–6 張：Tier 1 為 4 張、Tier 2 為 5 張、Tier 3–4 為 6 張；手機固定兩欄，桌面最多三欄，牌面全面放大。
- 麻雀手牌及候選牌組放大；手機手牌改為最多五張一行、候選區上移，所有候選牌組均保持完整可見。
- 收衫每局顯示 3–4 件大型衣物，洗衣籃改為大型兩欄排列；完成後新衣物會重新排位，不會互相重疊。
- 插花每頁只顯示四款大型花材，使用兩乘兩排列，並提供「換一批花材」。
- 指示、分數、按鈕及動作狀態文字同步放大；正在拿住的牌以金色粗框、光暈及抬起效果清楚顯示。

### 本輪 QA

- 握放狀態逐步驗證通過：張手只會準備；握拳 300ms 不拿；持續至 600ms 才拿；張手 300ms 不放；持續至 700ms 才放。
- 收衫搬運逐步驗證通過：未真正握拳不拿，移動期間保持拿住，未完成張手不放，完整放手才分類。
- 錯誤路徑：放錯洗衣籃只增加一次 `wrong`、衣物數目維持不變；揀錯花色啤牌不增加 `got`、牌數維持不變。
- 啤牌連續八輪驗證：場面依序為 4、4、5、5、6、6、6、6 張。
- 手機 390×844 及桌面 1280×900 已逐一檢視啤牌、麻雀、收衫及插花；沒有物件重疊、底部裁切或提示面板遮擋。
- 兩個 inline JavaScript block 均通過語法檢查，`git diff --check` 通過；標準 `web_game_playwright_client.js` 回歸測試成功，輸出於 `qa/grasp_accessibility/`。

### 待實機確認

- 仍建議以目標病人的實際手部能力、鏡頭距離及光線測試 480ms 握拳與 620ms 放手門檻；如太難或太容易，可只微調這兩個數值而不改變完整動作循環。

---

## 2026-08-09 Pilot Study 研究模式

### 標準化流程

- 主頁新增獨立「研究模式（Pilot Study）」入口；一般遊戲入口及六項活動保持不變。
- 治療師只輸入匿名 Participant ID、Session 1–5、FTHUE 4–5／6–7、患側及本節協助程度；輸入欄拒絕空格及姓名常用符號，只接受英文字母、數字、底線及連字號。
- 研究活動固定為「仁濟茶樓」點心配對、15 分鐘、字體大、dwell 1 秒，不容許臨場更改訓練重複次數或活動。
- 每節分為 7.5 分鐘單一任務及 7.5 分鐘雙重任務，450 秒時自動切換。Session 1、3、5 採單一→雙重；Session 2、4 採雙重→單一，以降低固定次序效應。
- 雙重任務的 distractor 升級按該階段內的正確次數計算；由雙重轉回單一時會立即移除未拿取的 distractor，避免條件污染。

### 校準及動作判定

- 研究校準要求手部連續被偵測 2 秒；FTHUE 4–5 另要求持續張手 2 秒及持續握拳 2 秒，三項均完成才可開始。
- 基本點心握放改為與其他搬運遊戲一致的完整循環：同一物件上張手準備 420ms、持續握拳 480ms 才拿取、持續張手 620ms 才放下。
- 開局／升級提示縮為右上角兩行，手機及 iPad 會避開 HUD；遊戲物件生成區下移，避免物件與分數或提示重疊。
- 插花在橫向／直向轉換時按花瓶比例重新定位已插花材，花材不會懸空或消失，仍可再次拿起調整。

### 匿名事件記錄及 CSV

- 所有研究資料只存在當次頁面的記憶體，不使用 localStorage、sessionStorage 或 cookies，亦沒有雲端上載。重新整理前必須由治療師下載 CSV。
- CSV 採 UTF-8 BOM，Excel 可直接開啟；每列包括版本、ISO timestamp、匿名編號、節數、FTHUE、患側、協助程度、階段、模式、事件、分數、正確、拿取、錯誤、追蹤狀態、游標位置及詳細資料。
- 事件包括 session／phase 開始與結束、校準完成、tracking lost／restored、pickup、正確／錯誤／目標外 drop、pause／resume。
- 結果頁顯示兩階段的正確、拿取及錯誤次數、追蹤中斷秒數及暫停次數，並提供具匿名編號及 Session 的 CSV 檔名。

### 本輪 QA

- 兩個 inline JavaScript block 均通過 `tools/checkjs.sh`；`git diff --check` 及禁止瀏覽器儲存檢查通過。
- Session 2 虛擬時鐘測試：起始次序為 dual→single；450 秒自動進入第二階段；900 秒自動完成，CSV 有兩個 phase summary 及 session end。
- 握放逐步測試：握拳 200ms 不拿；完成 480ms 後才拿；張手 300ms 不放；完成 620ms 後才正確放下並得 10 分。事件順序為 tracking detected → pickup → drop correct。
- CSV 實際下載成功：20 欄、8 列標準空白 session 事件，Participant ID 全部保持匿名代碼。
- 六項活動 × 兩個 FTHUE 級別共 12 個啟動回歸測試全部通過，沒有 browser page error。
- 桌面 1280×800、iPad 橫向 1180×820、手機直向 390×844 已完成視覺檢查；手機提示與 HUD 無互相重疊。
- 插花由 iPad 橫向轉直向後，已插花材數量、選取狀態及相對花瓶位置保持有效。

### 仍需實機 pilot 前確認

- 必須以目標中風長者的真實手部、照明、衣袖遮擋、鏡頭角度及患側擺位測試 MediaPipe 靈敏度；目前自動測試只驗證程式門檻及狀態流程。
- 建議先做 1–2 位非研究正式樣本的可用性演練，記錄需要口頭提示的位置，再鎖定 pilot 版本及不再更改門檻。

---

## 2026-08-10 動作提示及長者版控制項

### 指示精簡與動作優先

- 規則頁只保留核心動作次序；FTHUE 4–5 顯示「張開手 → 握緊拿取 → 張開手放下」，配對規則縮為一行。
- 遊戲中以大型動態提示顯示「握緊拿取」、「繼續握緊」、「保持握緊」及「張開手放下」，並顯示握放完成百分比。
- 次要配對提示固定於右上角，以較小字顯示，不再遮擋主要遊戲區。

### 控制項及手機版面

- 新增大型「返回」及「暫停」按鈕；暫停後按鈕清楚變為黃色「繼續」。
- 大型動作提示移至目標區上方，避免遮住點心碟及碟名。
- 手機 HUD 改為四個等寬欄位，完整顯示得分、正確、拿取及時間。
- 手機直向目標上移並加入高對比碟名描邊，避免底部裁切及黑底低對比。

### 本輪 QA

- iPad 橫向 1180×820 及手機直向 390×844 均沒有 HUD、控制項、右上角提示或動作提示互相重疊。
- 手機四個 HUD 欄位均完整位於 390px 畫面內，頁面沒有水平或垂直溢出。
- 握放門檻逐步測試通過：未完成握拳不拿取，未完成張手不放下；完成動作後才計分。
- 返回、暫停／繼續、規則跳過及點心遊戲啟動流程通過；瀏覽器沒有 console 或 page error。
- 兩個 inline JavaScript block 均通過 `tools/checkjs.sh`，`git diff --check` 通過。

---

## 2026-08-10 Pilot Study 專用雙重任務分流

- 研究模式改為校準後固定進行 15 分鐘 Motor + Cognitive Dual Task，不再於 7.5 分鐘時切換單一及雙重任務。
- 治療師可在開始前選擇並鎖定簡單版 `Sorting + Motor`，或進階版 `Sorting + Motor + Inhibition`。
- 簡單版只需辨認兩款點心並配對到同款碟；進階版由開始時加入 1 隻動物，按該節正確完成數逐步增加至 2 隻及最多 3 隻。
- 設定頁提醒同一參加者的五節訓練應使用同一版本，分流仍由治療師按理解、疲勞、視覺搜尋及動作安全作臨床判斷。
- 研究事件、摘要、文字狀態及 CSV 新增 `dual_task_level`；CSV 檔名加入 `simple` 或 `advanced`，研究版本更新為 `pilot-2.0.0`。

### 本輪 QA

- 以真實介面點擊驗證簡單版／進階版可來回選擇，開始校準後所選版本正確鎖定；空白 Participant ID 會顯示匿名編號格式錯誤。
- 簡單版由 900 秒開始至剩餘 449 秒仍維持同一個 dual-task phase，干擾物數量為 0；不會在 7.5 分鐘轉換任務。
- 進階版開始時有 1 隻動物；正確完成數達 5 及 10 時，干擾物分別增加至 2 及 3 隻。
- 900 秒後只產生一個 `dual` phase summary 並完成 session；CSV 實際下載成功，檔名為 `pilot-PCSV-session-2-advanced.csv`，所有列均包含 `dual_task_level=advanced_sort_motor`。
- 桌面 1280×800、iPad 橫向 1180×820、手機直向 390×844 均完成視覺檢查；手機沒有水平溢出，碟名完整顯示，進階物件改以兩欄多列安全分佈。
- `tools/checkjs.sh`、`git diff --check` 及標準 `web_game_playwright_client.js` 回歸測試全部通過；最終測試沒有 console 或 page error。

---

## 2026-08-10 首頁及遊戲情境精簡

- 首頁標題改為「中風復康：上肢功能日常生活訓練」，副標題改為「請選擇訓練模式」。
- FTHUE Level 4–5 及 Level 6–7 的臨床建議預設收起，以「顯示詳情」箭嘴按需展開。
- 研究模式入口只保留「治療師使用」，刪除首頁上的匿名編號、五節流程及 CSV 長句。
- 活動頁以 FTHUE 級別及訓練類型作主標題，副標題統一為「請選擇一個遊戲情境」，返回鍵改為「返回主頁」。
- 六個遊戲情境按最容易至最困難排列：插花、茶樓飲茶、衣物分類、啤牌、麻雀、煮蛋炒飯。
- 每張遊戲卡只顯示遊戲名稱、單句任務及難度，移除 FTHUE、動作模式及詳細玩法等重複資訊。
- 茶樓飲茶目標由白碟改為透明背景竹蒸籠 PNG，蒸籠內直接顯示相應點心。
- 手機直向的大型動作提示上移至物件與蒸籠之間，避免遮蓋蒸籠目標。

### 本輪 QA

- 已測試桌面 1280 × 800、iPad 橫向 1180 × 820，以及手機 390 × 844；主頁、遊戲選單及茶樓遊戲均沒有水平溢出或程式錯誤。
- 手機版的大動作提示已置於點心與蒸籠之間，不再遮擋蒸籠目標。
- 已確認六個遊戲依難度排列為：插花、茶樓飲茶、衣物分類、啤牌、麻雀、煮蛋炒飯。
- `tools/checkjs.sh`、`git diff --check` 及標準遊戲自動測試均通過。

## 2026-08-10 首頁及遊戲卡視覺優化

- 首頁改為三層標題：「仁濟醫院職業治療部」、「中風上肢功能訓練」及「請選擇訓練模式」。
- Level 4 及 Level 5 的螢幕距離說明縮短為半個手臂及一個手臂遠。
- 六張遊戲卡加入對應透明 PNG：向日葵、燒賣、衣物、啤牌、麻雀牌及蛋炒飯。
- 遊戲選單改為兩欄大卡片，圖片置於短文字旁，手機則維持單欄大觸控範圍。
- 已測試桌面 1280 × 800、iPad 橫向 1180 × 820 及手機 390 × 844；六張圖片均成功載入，沒有水平溢出或程式錯誤。

## 2026-08-10 訓練動作 GIF 及麻雀圖片

- FTHUE Level 4–5 卡加入張手及握拳的真人手部循環 GIF。
- FTHUE Level 6–7 卡並排加入筷子夾取及衫夾捏取的真人手部循環 GIF。
- Level 6–7 說明改為「建議訓練時拿夾子或筷子練習手指捏取」，並將「拿夾子或筷子」加粗。
- 麻雀遊戲縮圖改為透明背景、實物質感的香港麻雀牌。
- 六個遊戲的單句標註均移除句末句號。
- 已確認三個 GIF 各有 40 幀並成功循環載入；桌面及手機沒有水平溢出或程式錯誤。

## 2026-08-10 Pilot Study 多情境及每日 FTHUE 記錄

- Pilot Study 不再連續五節固定使用同一個「茶樓飲茶」情境，改為預先寫死的標準化輪替：Session 1 茶樓飲茶、Session 2 衣物分類、Session 3 啤牌分類、Session 4 衣物分類、Session 5 茶樓飲茶。
- 三個情境共用相同的配對引擎、15 分鐘訓練及預設重複次數、動作判定及簡單／進階雙重任務規則，只改變視覺情境，以減少沉悶感而不任意改變介入內容。
- 治療師於每日開始前記錄當日 FTHUE Level 4、5、6 或 7；Level 4–5 自動進入握放訓練，Level 6–7 自動進入精細動作訓練。
- 每節完成後可選擇記錄 post-session FTHUE Level 4–7，或選擇「未有重新評估」，避免強迫每日進行完整評估。
- 研究介面加入繁體中文及英文切換，所有 Pilot Study 設定、方案說明、結果摘要及 CSV 欄位均支援雙語工作流程。
- CSV 新增 `pre_fthue_level`、`post_fthue_level`、`scenario_id` 及 `scenario_name`，研究版本更新為 `pilot-2.1.0`。
- 「仁濟茶樓」已從活動名稱移除，統一使用「茶樓飲茶」。
- 三個真人手部 GIF 已重新製作為無明顯毛髮及無外框版本。

### 本輪 QA

- 已驗證 Session 2 會載入衣物分類，Session 3 會載入啤牌分類；Level 4–5 與 Level 6–7 均會自動載入正確的動作模式。
- 已完成繁體中文及英文介面切換、研究結果 post-session FTHUE 記錄，以及 CSV 實際下載驗證。
- 已測試桌面 1280 × 800、iPad 橫向及手機 390 × 844；研究設定、遊戲畫面及結果頁沒有水平溢出或程式錯誤。
- `tools/checkjs.sh`、`git diff --check` 及標準 `web_game_playwright_client.js` 回歸測試全部通過。

## 2026-08-10 精細動作 GIF 修正

- 還原上一版筷子及衫夾 GIF，移除新版本中筷子錯誤接觸手部及衫夾方向不合理的畫面。
- 已用八格接觸圖核對完整循環；筷子開合、手指位置、衫夾夾口及彈弓方向一致。

## 2026-08-10 Pilot Study 患者選擇及研究資料管理

- 研究模式加入核心介入描述：「由治療師按照患者當日的 FTHUE level 篩選合適遊戲，再由患者自行選擇遊戲情境的個人化上肢 motor-cognitive dual-task 訓練」，並提供完整英文版本。
- 取消預設固定情境次序；治療師輸入當日 FTHUE Level 後，系統只顯示合資格情境，再由患者自行選擇茶樓飲茶、衣物分類或啤牌分類。
- 五節安排改為彈性而標準化：Session 1 完整基線評估；Session 2–4 簡短 FTHUE 確認；Session 5 完整終期評估。每節均保留相同訓練重複次數、核心分類規則、動作判定及指定 dual-task 難度。
- 設定頁新增紀錄用途：正式研究資料、治療師試玩、病人練習／系統測試。
- 新增本次頁面資料管理器，可把紀錄標示為完成、退出研究、篩選不合格或排除，亦可刪除無用 trial。
- 只有「正式研究資料＋完成」會納入主要分析；試玩、練習、退出及排除紀錄會與正式分析資料分開匯出。
- CSV 版本更新為 `pilot-2.2.0`，新增 `data_use`、`record_status`、`include_primary_analysis` 及 `scenario_selection`。
- 所有 profile 只保留於本次頁面記憶體；重新整理頁面會清除資料，離開前必須匯出 CSV。

### 本輪 QA

- 已以正常介面完成正式研究及治療師試玩兩種 trial，確認正式完成紀錄納入主要分析，試玩紀錄不納入。
- 已驗證把正式紀錄改為 dropout 後會自動排除主要分析，並可刪除治療師試玩 trial。
- 已實際下載非正式／排除 CSV，確認包含資料用途、紀錄狀態及是否納入主要分析欄位。
- 已驗證 FTHUE 改變後情境選項即時更新，患者選擇會寫入紀錄及 CSV。
- 桌面 1280 × 800 及手機 390 × 844 已完成視覺檢查；三個情境及五節安排均沒有水平溢出或互相重疊。
- 兩個 inline JavaScript block、`git diff --check` 及資料管理流程均通過。

## 2026-08-10 Pilot Study 即時回饋及整體體驗

- 網站內的「劑量／dose」統一改為「訓練重複次數／training repetitions」。
- 每節結果頁加入三組可選填即時紀錄：病人意見、OT／OTA 動作品質觀察，以及治療師操作意見。
- 病人意見可記錄難度、趣味、活動動機、繼續使用意願及補充意見。
- OT／OTA 觀察可記錄軀幹代償、分離動作、主動關節活動幅度及具體動作描述。
- 治療師操作意見可記錄操作困難、技術問題及建議改善項目。
- Session 5 額外顯示整體體驗問題，包括整體趣味、感知幫助、繼續使用意願、最喜歡情境及整體意見。
- 所有回饋均加入中英文介面及 CSV，研究版本更新為 `pilot-2.3.0`。
- 研究結果卡在平板及桌面加闊至 720px，手機仍自動改為單欄，以減少欄位擠迫。

### 本輪 QA

- 已用正常表單操作填寫三組即時回饋及 Session 5 整體體驗，並實際下載 CSV 核對所有欄位與內容。
- 已確認 Session 5 整體體驗只在第五節顯示。
- 已確認桌面及手機沒有水平溢出，英文版及繁體中文版標籤均能正確切換。

## 2026-08-10 Pilot Study 研究量度框架 v4.2.0

- 結果頁新增 84 個結構化研究欄位，完整匯出至同一份 CSV；未量度項目保持空白，不以 0 代替。
- T0／T1 加入握力及捏力各三次測試，三次均有數值時才自動計算平均值；任何一次缺失，平均值保持空白。
- 加入評估者盲法、組別猜測、盲法破壞、ADL 完成時間、身體協助、口頭提示次數及任務完成情況。
- 加入訓練暴露及完成情況：實際休息、延長原因、第二區組完成情況、相隔日數、OT／PT／其他上肢訓練、自主練習、住院日數及 T0 至 T1 日數。
- 加入 intervention fidelity checklist，記錄患手、指定工具、姿勢、工具握法、拿取閉手、放置張手、認知流程及回饋設定是否依 protocol 執行。
- 加入不良事件嚴重程度、與訓練關聯、結果、研究偏差、偏差原因、資料影響、修正措施及缺失資料代碼。
- 病人接受程度增加理解度、可操作性及推薦意願，並保留趣味、難度、活動動機及再次使用意願。
- 訓練時間定義為 13 分鐘畫面流程加 2 分鐘即時回顧，合共 15 分鐘；CSV 分開記錄計劃時間及實際畫面流程時間。

### 本輪 QA

- 修正研究結果外層表格沒有顯示的問題；T0／T1 可見探索性結果，Session 5 隱藏評估專用欄位並顯示整體體驗。
- 握力 10、12、11 kg 自動平均為 11.0 kg；捏力 2、3、4 kg 自動平均為 3.0 kg。移除任何一次測試後，平均值即時清空。
- CSV 實際下載成功，共 179 欄；84 個表單欄位全部存在於匯出清單，Session 5 的 900／120／720／600 秒計劃時間正確寫入。
- 桌面 1440 × 1000、iPad 橫向 1180 × 820 及手機 390 × 844 已完成視覺檢查，沒有水平溢出；標準 browser-game client 回歸測試通過。
- 兩個 inline JavaScript block、`git diff --check`、重複 ID、禁止瀏覽器儲存及禁用字詞檢查全部通過。

### 研究限制

- 研究紀錄只存在當次頁面記憶體，重新整理前必須下載 CSV。
- MediaPipe 數據是螢幕互動及追蹤指標，不可當作臨床級運動學量度。
- 完整量度框架可提升 scientific rigour 及報告可分析性，但不能保證課程評分。

## 2026-08-10 Blinded pilot data-collection system（研究模式重建）v5.0.0

### 架構決定 Architecture

- 研究模式由單一頁面重建為 **四個獨立頁面／bundle**，放在 `research/`：
  - `research/index.html` — 角色入口 hub，只有三個大按鈕：盲法評估員、介入治療師、研究員／資料管理。
  - `research/assessor.html` + `assessor.js` — 盲法評估員 10 步 wizard（T0／T1）。
  - `research/intervention.html` + `intervention.js` — 介入治療師 Session 1–5 紀錄及 fidelity checklist。
  - `research/researcher.html` + `researcher.js` — passcode barrier、randomization、allocation、進度、合併及匯出。
  - `research/research.css` + `research/research-common.js` — 共用樣式及工具，內含 **零** allocation／組別／訓練資料。
- 主頁「研究模式」按鈕改為導向 `research/index.html`；原本頁內治療師設定畫面保留，並改由 `index.html?role=intervention` 深層連結開啟，確保現有全部遊戲、患者自選情境及 CSV 流程不受影響。
- 全部相對路徑（`../index.html`、`research.css`），可直接部署到 S3 靜態網站。

### Blinding 設計

- Assessor bundle 不載入、不參照、不 fetch、不儲存任何 allocation／group／session-training 資料；QA 實測 assessor 頁面對 `intervention.js`／`researcher.js` 的網絡請求為 0。
- Assessor DOM／JS state／匯出檔案的違禁字詞掃描結果為空（遊戲介入組、對照組、conventional、adherence、fidelity、Session 1、chosen_scenario、difficulty_track 等）。唯一出現「研究組別」的地方是 protocol 指定的盲法確認句「我不知道participant的研究組別」。
- 研究員頁使用 client-side passcode barrier，只儲存 SHA-256 雜湊（Web Crypto 比對）。臨時預設通行碼只在交付訊息中提供，不寫入網站檔案。頁面已顯示警告：此為 operational blinding barrier，並非 production authentication，正式使用前必須更改。Assessor bundle 完全沒有此 passcode。

### 評估員 wizard（Step 1–10）

- 每頁一個主要任務、`Step N of 10` 進度條、大按鈕 Previous／Save draft／Next、speechSynthesis 語音指示、可摺疊詳細指引、全部互動元素有 `data-testid`、繁體中文＋英文臨床詞、高對比大字。
- 持續顯示的 participant-responsive 休息控制（所有步驟可用）：暫停 condition 計時、開始休息計時、必須選擇原因（Fatigue／Pain／Discomfort／Postural adjustment／Participant request／Therapist safety decision／Other）、Resume 按鈕文字為「患者已準備好，繼續評估」，記錄次數、每次時長、總時長、原因及是否已繼續。**沒有固定 1 分鐘休息。**
- Step 1 匿名 ID 嚴格 `[A-Z0-9_-]`，拒絕空格／姓名／MRN 並顯示警告；盲法確認及「可能已解除盲法」（需原因＋評估員代碼，資料保留並記錄 breach）。
- Step 2 疼痛／疲勞 0–10 大按鈕（數字＋非顏色圖示標籤），包含指定粵語指導語；不安全或未準備好即封鎖 Next、顯示暫停評估並要求原因。
- Step 3 FTHUE-HK 只記錄醫院正式評估結果，顯示指定提示語，不自訂評分規則。
- Step 4／5 握力及捏力三次測試，unable 記為 N.A.（永不為 0），三次齊全才自動平均；設有 start rest 及 ready-next-trial 控制。
- Step 6 ADL 三個內部小畫面（進食／梳洗／穿上衣），採用醫院正式分數；T1 顯示指定一致性提示語。
- Step 7 標準化設定：固定情境「茶樓飲茶」，T0 只可隨機排序一次後鎖定；T1 必須上載 `ParticipantID_T0_settings.json`，核對 ID 後載入並鎖定患側、motor task、工具、pinch type、食物／碟大小、相機位置、認知任務及難度、時間及次序，T1 沒有隨機排序。
- Step 8 每次只顯示一個 `Condition N of 3`，依鎖定次序；三段指導語按 protocol 原文；自動 correct/min、accuracy=(hits+CR)/total×100、Motor DTC 及 Cognitive Accuracy DTC，分母為 0 時顯示「不能計算，請報告raw scores」。
- Step 9 休息紀錄檢視；Step 10 評估後疼痛／疲勞、新症狀、AE、完成情況、自動 delta 及 active／rest 時間、驗證畫面（缺失、範圍、unable 無原因、T0／T1 不一致、active time 不足）、返回修改／確認鎖定；鎖定後只能透過 append-only audit trail 更正（保留原始值、更正值、原因、時間、評估員代碼）。

### 匯出

- T0：`P001_T0_assessment.csv`、`P001_T0_settings.json`；T1：上載 settings JSON 後下載 `P001_T1_assessment.csv`。
- 另設 data dictionary、condition-level raw CSV、rest／adverse-event（含更正紀錄）CSV。全部 UTF-8 BOM、CSV 注入防護、可重新解析。
- 顯著「尚未下載」狀態、下載成功提示，以及未下載時的 beforeunload 警告。

### 介入治療師及研究員

- 介入治療師頁標題「介入治療師模式：Session 1–5」，記錄組別、節次、FTHUE、遊戲／傳統治療、患者選擇的情境、工具、難度、實際 active 時間、participant-responsive 休息、表現、協助、軀幹代償、疼痛／疲勞、技術問題、AE、deviation 及 8 項 fidelity checklist；active 與 rest 時間分開；可於新分頁開啟現有訓練遊戲。
- 全站刪除固定「休息 1 分鐘」：`PILOT_REST_SECONDS` 改為 0，休息階段改為向上計時並等待「患者已準備好，繼續訓練」按鈕；中英文 protocol 文字同步更新。
- 研究員頁：passcode → 1:1 permuted-block randomization（block 2／4／混合，seed 可重現）、分配標籤在按「揭示」前隱藏、參加者進度（T0／T1／S1–S5／缺失／breach／deviation）、CSV／JSON 匯入、只以匿名 ID 合併、分開匯出 `merged_dataset_anonymized.csv` 及 `allocation.csv`。

### 測試模式

- Assessor 及 intervention 均設 TEST001（完整）、TEST002（休息／暫停）、TEST003（捏力 unable＋缺失資料）預設；研究員可一次載入 TEST001–TEST003。測試資料以斜紋橫額及 `test_record=TEST` 欄清楚標示。

### 本輪 QA

- `node --check`：4 個 research JS 檔及 index.html 兩個 inline block 全部通過；無重複 id／data-testid。
- 公式實測：握力 10／12／11 → 11.00；捏力 2／3／4 → 3.00；single motor 20 correct／120 s = 10 CPM，dual 15／120 s = 7.5 CPM → Motor DTC 25%；single cognitive 9／1／2／18 → 90%，dual 7／3／4／16 → 76.7% → Cognitive DTC 14.8%；pain Δ 2、fatigue Δ 3。
- TEST003：捏力 unable → mean 及 trial 全部空白（非 0）；握力缺一次 → 平均值空白；single 表現為 0 → 兩個 DTC 顯示「不能計算，請報告raw scores」。
- 下載實測：5 個檔案成功下載，assessment CSV 117 欄、含 UTF-8 BOM，settings JSON 21 個欄位可重新解析並於 T1 載入及鎖定；ID 不符時顯示明確錯誤及預期檔名。
- 流程實測：ID 格式警告、breach 必填、暫停評估封鎖、休息原因必填、休息期間 condition 計時暫停、ADL 三個小畫面、Condition 1→3 依序、鎖定後輸入停用並可 append 更正（原始值保留）。
- 研究員實測：錯誤 passcode 被拒、臨時通行碼可解鎖、序列 6A／6B 平衡且同 seed 可重現、指派後仍隱藏、按揭示才顯示、匯入評估 CSV 後進度表更新、匯出資料集不含 allocation 欄位。
- beforeunload 實測：有未下載資料時彈出瀏覽器離開確認。
- 版面：1440×900 及 1180×820 四頁均無水平溢出、無 console error、所有互動元素 ≥44px；瀏覽器儲存 API 使用量為 0（localStorage／sessionStorage／cookie 皆空）。
- 標準 browser-game client 回歸測試通過（`qa/blinded-pilot/`），主頁遊戲、`?role=intervention` 深層連結及情境選擇正常。

### 已知限制

- 靜態 client-side passcode 只是 operational blinding barrier，任何人檢視原始碼即可看到雜湊值；不是 production authentication，正式研究前必須更換並配合行政管控。
- 資料只存在於當前頁面記憶體，重新整理或關閉前必須下載；沒有伺服器備份。
- Blinding 依賴使用流程（評估員只用 assessor 頁面、不接觸 allocation.csv），技術上無法防止人為在同一部裝置開啟研究員頁面。
- ADL 及 FTHUE-HK 只記錄醫院正式評估結果，系統不提供評分規則，亦不可取代正式評估。
- 本系統為 pilot／research prototype，並非醫療儀器，不能保證任何臨床療效或課程評分。

### 交付前補充 QA 與修正

- 修正 `/research` clean URL 的 base path、CSS 及三個角色入口連結；`/research` 與 `/research/index.html` 均可正常顯示並開啟正確頁面。
- 研究入口卡片取消瀏覽器預設底線，維持清晰的醫院系統視覺層級。
- 研究員頁不再顯示或記錄臨時通行碼明文；網站檔案只保留 SHA-256 雜湊值，通行碼只於交付訊息提供。
- 再次完成 research JavaScript 語法、主頁 inline JavaScript、實際瀏覽器儲存 API、assessor 禁止披露字詞、assessor script imports 及通行碼明文掃描，全部通過。
- 以標準 browser-game Playwright client 再測 FTHUE Level 4–5 遊戲庫；六個情境、圖片、難度標籤及返回主頁按鈕正常，`render_game_to_text` 回報的 level、mode、duration 及 activities 與畫面一致。

## 2026-08-11 Session 自動回填流程

- 介入資料頁改為最短操作：匿名編號、組別、Session、當日 FTHUE、患側及安全確認後，遊戲組只需選擇情境、工具及難度，再按「開始遊戲」。
- 遊戲完成後新增「返回資料記錄並自動填寫」，自動帶回實際遊戲時間、得分、正確、錯誤、跌落、拿取、暫停、追蹤中斷及技術故障資料。
- 自動回填後只需按「保存並下載 CSV」；檔名包含匿名編號及 Session。
- 協助程度及軀幹代償不會由相機推斷，預設為「未觀察」；病人反應及治療師觀察收進「選填：如有時間再填」。
- 傳統治療組沒有遊戲自動數據，因此保留簡短計時及選填活動名稱。

## 2026-08-11 右側追蹤及提示位置修正

- 將相機畫面中央安全區擴展至整個遊戲畫布：手腕到達相機橫向 12%–88%、縱向 8%–86% 時，已可觸及畫布四邊，毋須把手移到容易漏失的鏡頭邊界。
- 降低 MediaPipe hand detection、presence 及 tracking confidence 至 0.35，改善右半畫面及高齡／慢速手部的偵測連續性。
- 加入五幀中位數濾波、3px dead zone 及按移動距離調整的 EMA；接近目標時加強穩定，較大 reaching movement 仍保持反應速度。
- 短暫漏失偵測的 grace period 增至 750ms；期間保留上一個 cursor 及 grasp 狀態，避免到右下角時突然掉牌。
- 遊戲主要指示改為右上角 270px 內的兩行短提示，次要配對規則縮小放在其下；desktop、iPad 橫向及直向均不與底部目標重疊。
- QA：右下角糯米雞 grasp → carry → release 成功，得分 0→10、correct 0→1、held 回復 none；相機座標 (0.88, 0.86) 映射至 1366×768 畫布的 (1366,768)；七個邊緣雜訊樣本經濾波後最後三點 spread 為 x=0px、y<1px。
- QA：1366×768、1180×820、820×1180 均無水平溢出或提示／目標重疊；暫停→繼續→返回使用正常按鈕操作通過；inline JavaScript syntax、`git diff --check` 及標準 browser-game client 全部通過，console error 為 0。
- 已知限制：雲端無法接駁病房實際 iPad 相機，因此 MediaPipe 的最終手部偵測仍需在 Safari 實機以患側手測試。

## 2026-08-11 右上角提示安全區修正

- 遊戲會量度右上角狀態提示、主要指示及次要規則的實際範圍，並把整個範圍設定為禁止生成物件的安全區。
- 第一局在提示顯示後會再次檢查所有遊戲物件；如有物件落在提示下方，系統會立即重新安排位置。
- 最終瀏覽器測試：1180×820 橫向及 820×1180 直向均為 0 個提示／點心重疊，直向版沒有水平溢出，console error 為 0。
- 視覺檢查確認右上角提示下方保持空白，右側點心仍位於可觸及的遊戲範圍。

## 2026-08-11 防止過早放手

- 握住物件後，不再因一至兩隻手指的短暫追蹤抖動而開始放手；四隻主要手指中至少三隻必須清楚伸直。
- 放手確認時間由 620ms 增至 1000ms，並同步套用於點心、麻雀、啤牌、收衫及插花等握放遊戲。
- 自動測試：拿取成功後持續握拳 1.25 秒仍保持物件；張手 650ms 仍不放下；持續張手超過 1 秒才完成放手；console error 為 0。

## 2026-08-11 Pilot Study 密碼入口

- 首頁按下「研究模式（Pilot Study）」後先顯示大型密碼對話框。
- 密碼使用 SHA-256 比對，不放入網址；正確輸入 `DT123` 才前往資料收集頁。
- 錯誤密碼會停留在首頁並顯示「密碼不正確」，可取消或按 Esc 關閉。
- 820×1180 平板／手機版自動測試通過：對話框顯示、錯誤密碼阻擋及正確密碼跳轉均正常，console error 為 0。

## 2026-08-11 物件邊緣拿取及手抖容錯

- 拿取範圍改為物件半徑加可見手圈半徑；手圈外邊一碰到物件外邊便可開始拿取。
- 接觸目標會保留 450ms，手抖令手圈短暫離開時不會立即清除拿取進度。
- 張手準備時間由 420ms 縮短至 280ms，但仍必須真正握拳並維持 480ms 才會拿到，避免自動吸取。
- 同步套用至點心及使用共用選取器的麻雀、啤牌、收衫和插花等遊戲。
- 自動測試：只在物件邊緣接觸時保持張手不會拿取；模擬短暫抖離後握拳可成功拿取；console error 為 0。

## 2026-08-11 患側定向搬運版面

- 正常遊戲開始前必須選擇左患側或右患側；Pilot Study 直接使用該次記錄內的患側設定。
- 點心配對、衣物分類及插花的可搬運物件由身體中線附近開始，放置目標改到患側外下方。患側名稱直接對應畫面方向：右患側向畫面右外下方，左患側向畫面左外下方。
- 主要提示簡化為「中線拿取 → 向左／右外下方放置」，減少患者不必要地跨越中線或反覆向內側搬運。
- 此版面只提供患側肩外展向外滑動的空間提示，不能單靠鏡頭證明承重質素或肌張力下降；治療師仍需觀察肩胛抬高、軀幹代償及實際 movement quality。
- QA：1180×820 及 820×1180 均已核對患側方向；右患側的籃／花瓶位於畫面右外側，左患側位於畫面左外側。衣物及花材由中線開始；正常流程未選患側時會阻止繼續，選擇後提示清除。

## 2026-08-11：花瓶、麻將及啤牌患側外展方向

- 插花維持花枝由畫面中間拿取；右患側的花瓶放在畫面右側，左患側的花瓶放在畫面左側。
- 麻將及啤牌的候選牌集中在畫面中間，新增患側外下方「放牌區／收牌區」。患者必須先拿牌、移到患側外方，再放手或停留確認，系統才會處理選牌及計分。
- Level 4–5 已驗證完整握住、搬運及持續張手放牌流程；Level 6–7 已驗證停留拿牌、搬運及在放牌區停留確認流程。
- 橫向 1180×820 及直向 820×1180 已檢視左、右患側版面，候選牌、花瓶及放牌區沒有互相遮擋。
- inline JavaScript、`git diff --check`、標準 browser-game client 及 tablet portrait browser QA 全部通過。

## 2026-08-11：修正患側方向及麻將重疊

- 按臨床使用者回報，取消患側方向的鏡像反轉：右患側所有目標固定在畫面右邊，左患側固定在畫面左邊。
- 麻將橫向畫面由兩欄改為最多三欄單行排列，縮小候選組外框並把整組候選牌稍微移離患側放牌區，避免上下兩行互相重疊。
- 手部偵測狀態移到左上方分數列下方，避免遮住右上角遊戲指示。

## 2026-08-11：正式 Pilot Study 納入標準改為 FTHUE Level 5–7

- 正常模式的 Session 1–5 只可選擇 FTHUE Level 5、6或7，Level 4不能開始正式研究訓練。
- T0正式評估如記錄為Level 1–4，資料仍可如實保存，但系統會標示不符合正式納入標準。
- T1仍可記錄實際FTHUE Level 1–7，以保留病人訓練後可能升跌的真實結果。
- Level 4一般遊戲功能保留作治療試用，不納入正式 Pilot Study 主要分析。

## 2026-08-11：Level 4桌面中線模式及Level 5–7手勢分級

- 首頁把舊有Level 4–5合併選項拆成三個入口：Level 4桌面中線、Level 5握放、Level 6–7拇食指捏取。
- Level 4所有情境使用桌面承托概念：物件由畫面下方中線開始，沿中央視覺走廊向前方目標放置；不使用患側外展版面及速度壓力。
- 茶樓飲茶、煮飯、麻雀、啤牌、收衫及插花均加入同一條中央走廊及向前箭嘴；Level 4左右患側均維持中線路徑。
- Level 5使用張手準備、握緊拿取、維持搬運及持續張手放下。
- Level 6–7改用真正的拇指尖與食指尖距離判定：分開準備、捏合拿取、維持捏合搬運及重新分開放下；此判定不代表捏力測量。
- 正式Pilot Study仍只納入FTHUE Level 5–7；Level 4保留為一般臨床試用模式。
- Level 4詳情加入簡短停止提示：如出現肩聳、軀幹傾斜、手指愈握愈緊或疼痛，先暫停；不把桌面承托描述為必然降低張力。
- 修正麻雀放牌區遮擋、Level 4啤牌底部裁切及插花空白花架框。
- 已完成inline JavaScript語法、`git diff --check`、標準browser-game client、1180×820六個遊戲畫面及820×1180關鍵畫面QA；Level 4=`dwell`、Level 5=`grasp`、Level 6–7=`pinch`，console error為0。

## 2026-08-12：Level 4–6 獨立技術驗證

- 建立可重現的 Level 4–6 Playwright 技術驗證套件，不再用舊有 Level 4–5／6–7 合併測試代替逐級證據。
- Level 4 獨立驗證桌面中線停留拿取、向前搬運、正確／錯誤放置及 750ms 追蹤中斷容錯。
- Level 5 獨立驗證張手準備、至少兩指屈曲拿取、hysteresis 防誤放、持續張手放下及異常 landmark 安全失敗。
- Level 6 獨立驗證正規化拇食指 aperture 的 enter／hold／exit hysteresis、分指準備、完整捏取搬運放下及異常 landmark 安全失敗；此功能不量度 pinch force。
- 修正大型 Level 4 物件令兩個目標碰撞區重疊時，程式固定選第一個目標的錯誤；現在從所有相交目標中選最近者。
- 修正左上 HUD 與右上指示被合併成整幅大禁區的幾何錯誤；改為獨立安全區，並以標準化三槽位置防止 Level 5–6 點心重疊及減少隨機 path-length 變異。
- 最終單輪結果為 47/47：Level 4 13/13、Level 5 17/17、Level 6 17/17；同一全套測試連續 30 輪全通過。
- 原有 Level 3 Data Collector 10/10 及 Sandbox Engine 10/10 回歸測試保持全通過；標準 browser-game client 三輪、1180×820 橫向及 820×1180 直向視覺 QA 全通過，console error 0、水平／垂直 overflow 0。
- 結論只屬 software technical verification，不代表臨床效度、病人安全性、治療成效或醫療儀器等效性；仍需真實 iPad Safari、相機距離、病房光線及目標患者作實機驗證。

## 2026-08-12：Level 3–6 單一網站入口、教學影片及手勢偵測改善

- 主頁新增 FTHUE Level 3 卡片，直接連到保留原有驗證邊界的 `Level 3 Bilateral Sandbox`；Level 3–6 現由同一網站入口進入，但不把 Level 3 引擎硬併入 Level 4–6 手勢引擎。
- Level 3、4、5、6 各加入一段 8 秒、960×540、H.264／yuv420p 的無聲教學動畫，分開交代環境設定及受訓動作；每張首頁卡片的 GIF／動作示意旁均有播放按鈕。
- Level 5 修正個人化 grasp calibration 錯誤綁定舊 Level 4 stratum 的問題；Research Mode 及普通模式現均要求持續張手與握拳各 2 秒，再套用該次 session 的個人 enter／exit threshold。
- Level 6 改用掌長及掌寬的較穩定 normalization、降低 MediaPipe presence／tracking confidence、加入 120ms gesture confirmation，以及個人化 pinch enter／exit／open threshold；校準及失敗提示要求手腕、拇指及食指同時入鏡。
- Level 6 明確提示先以裸手校準；如筷子或夾子遮擋指尖，改用裸手螢幕捏取。系統只量度 normalized thumb-index aperture，不量度 pinch force。
- 最終 QA：Level 3 回歸測試 20/20、Level 4–6 技術驗證 47/47、標準 browser-game client 通過；820×1180 iPad 直向版有 4 張 Level 卡及 4 個影片按鈕，影片 metadata／播放、Level 3 路由、水平及垂直 overflow、console error 全部通過。

## 2026-08-12：臨床安全檢討 P0 修改（Level 3–6）

### 1. 共用強制安全確認畫面
- Level 4、5、6 進入相機／遊戲前，以及 Level 3 進入相機／Session 前，均先顯示 `#screen-safety`（Level 3 沙盒為頁內 `#safetyGate`）。
- 內容為繁體中文、治療師監督框架，逐項列出：醫學狀況穩定並可安全坐穩、患側上肢已有承托、已檢查疼痛／疲勞／手部繃緊基線、先做三次練習、患者隨時可休息或停止、重視動作質素而非分數。
- 必須勾選「治療師確認」後「確認，繼續」才會啟用；重要安全資訊全部直接顯示，不再收藏在「顯示詳情」內。
- 明確聲明本程式不會自動偵測代償、肌張力或痙攣。

### 2. Level 4–6 遊戲畫面常設「休息」／「停止」
- 遊戲 HUD 常設大按鈕 `button-game-rest`、`button-game-stop`，另有 `button-compensation-observe`。
- 「休息」會暫停計時（`state.paused`）並顯示「放下雙手、放鬆肩膀」，必須按明確的「繼續」才恢復。
- 「停止」先要求選擇停止原因（患者要求／疼痛／疲勞／技術問題／其他），記錄 `stop_reason`、`stopped_early` 後安全結束並返回結果畫面，不會意外匯出或遺失資料。

### 3. Level 4：距離校準與代償提示
- 校準畫面加入治療師簡報：必須先做 3 次練習，採用「無肩膊抬高、無軀幹傾斜、無疼痛、手指無愈來愈繃緊」的最遠距離；用語改為「慢慢向前滑」，不施加速度壓力。
- 治療師可人手記錄觀察到的代償；同一項代償第二次被記錄時暫停並提示縮短距離或降低難度。此為人手觀察確認，**程式不會自動偵測代償**。

### 4. Level 5：輕握用語、個人化放手門檻、最長持物時間
- 所有面向患者的「握拳／握緊」用語改為「輕輕合手拿起」「保持輕握」；只有內部變數與程式註解保留舊命名。
- 介面明確說明放手採用患者自己校準的張開幅度，不需要張到完全伸直；判定邏輯使用該次 session 的個人 threshold。
- 加入保守的最長持物時間（預設 5 秒），逾時暫停並提示「放下物件、張開手、放鬆」，需治療師／患者明確恢復；記錄 `hold_timeout`。
- 連續延遲或未能放手達設定次數時暫停並提示重新評估，記錄 `repeated_release_difficulty`。
- Level 5 預設使用較大物件及較短距離。

### 5. Level 6：裸手 aperture 為預設
- 明示裸手拇食指張開幅度偵測為預設方式；實物木釘或筷子屬治療師可選的額外練習，軟件**不會偵測夾力**，亦不把筷子描述為標準。
- 提示改為「只需輕輕捏合，不要用盡力」；個人化 aperture 校準保留。
- 指尖被遮擋導致追蹤失敗時，明確指示改用裸手。

### 6. Level 3 沙盒
- 面向患者的「雙手合攏／互扣／保持合攏」用語，全部改為患手在承托下輕輕擺放、手指不需互扣或用力握住。
- 頁面頂部加入顯眼紅色警告：肩膊拉扯、手部愈來愈繃緊、軀幹側傾或疼痛須立即停止；原有「只供治療師與工程人員作影子測試」的監督警告保留。
- 「目標抬高角度 30/45/60」改名為中性的「節次協議標籤 A/B/C」，因實際任務是桌面橫向滑行；舊有數值欄位（`targetElevationDeg`／`therapist_selected_target_elevation_deg`）以 `PROTOCOL_VARIANT_LEGACY_DEG` 映射保留，向後相容既有匯出與 R pipeline。
- 橫向距離預設改為「短」，並提示由治療師選出無疼痛、無代償的範圍。

### 7. 相機失敗處理
- Level 4–6 及 Level 3 均以頁內錯誤面板顯示，附「重新嘗試」與「返回」按鈕，不再只用 alert 或無限等待。
- 分別處理 getUserMedia 不支援、權限被拒、找不到裝置、裝置被佔用及一般錯誤；只向患者顯示簡短技術代碼，不顯示原始錯誤堆疊。

### 8. 資料欄位與研究安全性假設
- Session CSV 追加（向後相容）欄位：`safety_ack_level`、`rest_count`、`rest_total_sec`、`stop_reason`、`stopped_early`、`tracking_failure_count`、`hold_timeout_count`、`release_delay_count`、`repeated_release_difficulty`、`difficulty_reduced_count`、`therapist_observed_compensation`。
- 研究入口新增安全性假設段落：在治療師全程監督、個別化無痛範圍、上肢有承托、緩慢自訂節奏及即時休息的條件下進行；結果指標為可接受的完成率、無介入相關 SAE、無持續屈肌張力惡化訊號，**不表述為「沒有傷害」**。
- 同時列明程式不會自動量度肌張力或痙攣。

### 9. 測試結果
- Level 4–6 技術驗證（Playwright，`sandbox/level4-6-technical-validation`）：**120/120 通過**（Level 4 41、Level 5 41、Level 6 31），console error 0，新增安全確認、休息／停止、代償提示、hold timeout、放手困難、相機錯誤及資料欄位檢查。
- Level 3 沙盒 node:test：**29/29 通過**（原有 20 項回歸 + 9 項新安全與用語測試）。
- `index.html` 兩個 inline script 及 research／sandbox 全部 JS 通過 `node --check`。
- 未引入任何新依賴或後端。

### 10. 仍需真實 iPad 床邊驗證的限制
- 相機權限、裝置佔用及 Safari 私隱提示的實際行為，只能在真機測試。
- 5 秒最長持物時間及放手困難門檻為保守預設值，須按實際患者反應調整。
- 代償、肌張力及痙攣全部依靠治療師臨床觀察，程式無法自動判斷。

## 2026-08-12：桌面相機偵測及 participant-first 精簡介面

- Level 3 不再把 `poseWorldLandmarks` 缺失視為追蹤失敗；改以肩寬正規化的 2D 手腕距離判定，讓直立但稍向下傾的 iPad 可在桌面視角繼續運作。
- Level 3 放手只會在側滑進行中觸發物件消失，不會被雙手非同步警告攔截；中央準備階段仍保留非對稱防線。
- Level 4 掌部偵測只要求 wrist 與四個掌指基部 landmarks，不因桌面視角下指尖短暫遮擋而整體失效。
- Level 5 放手門檻改為按患者當日校準的可達張手幅度，降低近乎完全伸指才可放手的要求。
- 相機要求提升至 960×720 ideal、24–30 fps，校準提示明確要求直立 iPad 稍向下傾，肩、肘、手及完整路徑入鏡。
- 參與者主要流程已大幅減字：Level 卡、設定、安全確認、校準、規則及結果畫面只保留動作與安全關鍵詞；重複圖說隱藏，活動目標及校準長說明改為摺疊詳情。
- 保留治療師全程監督、停止準則、Level 3 影子測試限制、私隱及臨床／技術限制，不以減字換取安全資訊缺失。
- 回歸結果：Level 3 Data Collector + Sandbox **31/31**、Level 4–6 **120/120**、iPhone／iPad 版面 **7/7**；inline JavaScript 語法檢查通過。
- 真實 iPad Safari 的鏡頭高度、向下傾角、病房光線、衣袖／桌面遮擋及患者手部姿勢仍需床邊驗證。

## 2026-08-12：iPad 左右映射、桌面備援及握放校準修復

- 修正普通模式校準畫面把鏡像影片及已映射 overlay 同時反轉的錯誤；現在影片只鏡像一次，綠點、遊戲座標及患者看到的方向一致，並保留「左右反轉」按鈕作真機例外處理。
- 修正 Level 3 原本未鏡像相機、但方向選單仍預設為相反 X 軸符號的錯誤；相機、Pose landmarks、中央線及左右目標現在使用同一顯示座標。
- Level 4 在桌面遮擋指尖或 Hand Landmarker 單幀失效時，新增患側 Pose wrist 備援；Hand 模型失敗不再阻止可用的 Pose 模式開始。
- iPad／iPhone 預設使用 MediaPipe CPU delegate，其他裝置先試 GPU，失敗後亦會重試 CPU；Hand 及 Pose confidence 降至較適合桌面遮擋視角的保守門檻。
- 修正 Level 5 舊 grasp score 因距離比例被 clamp 而令張手與屈曲手接近同分的問題；現在至少兩指屈曲才進入握取，至少三隻主要手指重新張開才放手，並保留患者當日個人化 threshold。
- 修正 Level 5／6 校準的循環依賴：舊版要先通過未校準的通用手勢判定，才會收集 closed samples；新版先量度張手／張指基線，再以同一人的相對變化收集輕合手／輕捏數據。
- Level 3 預設畫面移除研究參數、遙測、console、圖例及長篇 footer，只保留安全提示、相機、校準、Session 控制、目標、分數及一句動作提示；目標改成高對比圓形並使用「中央／向左／向右」。
- 回歸結果：Level 3 **31/31**、Level 4–6 **120/120**、鏡像／CPU／Pose fallback／握放規則 **5/5**、iPhone／iPad 版面 **7/7**，inline JavaScript 及 `git diff --check` 通過。
- 以上仍屬軟件與模擬驗證。真實 iPad 相機曝光、桌面遮擋、個別中風手姿勢及 Safari MediaPipe 行為，必須由同一部實機重新測試後才可判定是否真正解決。
## 2026-08-16 — Level 3 安全確認文字定稿
- Level 3 進入遊戲前的標題改為「開始前安全確認（FTHUE Level 3）」。
- 動作要點明確列出：雙前臂置於桌面毛巾、好手帶動患手向患側肩外展及外側滑動、毛巾跟手、軀幹不側彎或旋轉。
- 共用安全清單合併成五項：坐姿及承托、開始前評估、3 次無痛試做、可隨時休息／停止、慢穩而不追求次數。
- 回歸結果：介面及 iPad 版面 **8/8**、Level 3 **31/31**、Level 4–6 **120/120**；直向及橫向安全畫面均無橫向溢出，確認後「繼續」按鈕正常啟用。

## 2026-08-16 — Level 3 動作品質警示及 Level 5 放手偵測修正
- Level 3 訓練提示修正為：肩外展向患側外滑；手肘按能力保持或逐步伸直；避免左右不對稱及軀幹代償。肩外旋不是此遊戲的指定訓練方向。
- 在可見肘部 landmarks 足夠穩定時，加入持續伸肘角度下降及患側手腕向內偏移的影像提示。提示只代表 screen-space 動作品質警示，不是肩關節旋轉、肌張力或痙攣的臨床量度。
- 錯誤模式持續約 350 ms 才觸發，降低單幀誤報；相機框邊緣短暫閃動並在既有提示欄顯示「治療師請即時檢查」，不新增遮蓋手部或目標的浮動視窗。
- Level 5 進入握取仍要求至少兩指屈曲；持物後只需兩隻主要手指重新張開便可放手。張手／輕合手校準採用患者當日範圍，並縮短校準及放手等待時間。
- 保留真機限制：單鏡頭不可直接判定肩關節旋轉、承重質素、tone 或 spasticity；上述提示必須由治療師觀察確認。
- 最終 iPad 1180×820 視覺驗收：警示同步顯示於首屏頂部安全列，安全列及相機邊框短暫閃動；不覆蓋相機畫面，亦無水平 overflow。
- 最終回歸：Level 3 **23/23**、tracking/layout **14/14**、Level 4–6 **120/120**；全部 inline script 語法檢查通過。

## 2026-08-16 — Level 3 安全確認三項精簡
- 開始前安全確認改為用戶核定的三項內容：監督與立即停止、毛巾承托側滑與軀幹正中、三次無痛試做與慢穩休息。
- 保留治療師確認勾選及原有即時停止／動作品質警示；刪除重複清單文字。
- 回歸結果：Level 3 **23/23**、iPad／iPhone layout **8/8**、inline script 語法及 diff check 通過。

## 2026-08-16 — Level 4 安全確認三項精簡
- Level 4 開始前畫面改為用戶核定的三項內容：監督與停止準則、滑板離身 10–15 cm 的安全前滑姿勢、三次無痛試做與可隨時休息。
- Level 4 模式隱藏原有重複監督句及詳細動作段落，只顯示三項核定文字；治療師確認勾選、返回及繼續機制保留。
- Level 5–6 的既有共用安全內容不受影響。
- 回歸結果：Level 4–6 技術驗證 **120/120**、iPad／iPhone layout **9/9**、inline script 語法及 diff check 通過。

## 2026-08-16 — Level 5 安全確認五項精簡
- Level 5 開始前畫面改為用戶核定的五項內容：患手伸手／輕合／張手、軀幹正中、三次無痛試做、慢穩及可休息、治療師監督與停止準則。
- Level 5 模式隱藏原有重複監督句及詳細動作段落；治療師確認勾選、返回及繼續機制保留。
- Level 4 與 Level 6–7 的安全內容不受影響。
- 回歸結果：Level 4–6 技術驗證 **120/120**、iPad／iPhone layout **10/10**、inline script 語法及 diff check 通過。

## 2026-08-16 — 所有 Level 跳過獨立安全確認頁
- 一般參加者流程不再顯示「開始前安全確認」中轉頁。
- Level 3 從級別選擇直接開啟雙手外側滑動模組；Level 4–7 從設定直接進入相機校準；重玩亦直接返回校準。
- 安全頁程式保留供研究／QA檢查；遊戲內休息、停止、相機錯誤及動作品質警示全部保留。
- 回歸結果：Level 3 **23/23**、全站流程及版面 **11/11**、Level 4–6 技術驗證 **120/120**；inline script 語法及 diff check 通過。

## 2026-08-16 — Level 6–7 安全確認文字定稿
- Level 6–7 安全內容改為用戶核定的五項：患手伸手／輕捏／張指、軀幹正中、三次無痛試做、慢穩及可休息、治療師監督與停止準則。
- 一般參加者流程仍按最新決定直接跳過安全確認頁；文字保留供研究／QA或日後重新啟用。
- 回歸結果：Level 4–6 技術驗證 **120/120**、全站流程及版面 **12/12**、inline script 語法及 diff check 通過。

## 2026-08-17 — Level 3 患側方向及單一步驟啟動修正
- Level 3 不再預設左患；治療師必須先選「左手患側」或「右手患側」，否則開始按鈕維持停用。
- 每次循環固定為「中央 → 患側肩外展外滑 → 返回中央」，完成後不再錯誤切換至健側方向。
- 首次患側外滑會按實際 landmark 位移自動綁定左右座標，避免前置鏡頭鏡像與實際患側不一致。
- 「開始 Level 3 遊戲」單一按鈕會建立 session、啟動本機相機及進入校準；相機失敗時顯示可重試錯誤，不會停在無反應狀態。
- iPad 推論間隔改為 50 ms，其他裝置 40 ms；移除重複的 canvas 相機重畫，並將訓練錄影降至 12 fps，減少同一裝置上的處理競爭。
- 自動回歸 **51/51 通過**；標準遊戲 runner 確認右患啟動後 `sessionActive=true`、`targetDirection=RIGHT`，互動式 iPad QA 亦確認左右患側選擇及相機錯誤 fallback 無 console error。

## 2026-08-17 — Level 3 共用遊戲庫與 Level 4 複合關節控制修正
- Level 3 不再跳往獨立診斷頁，現可直接進入插花、茶樓飲茶、衣物分類、啤牌及麻雀遊戲。
- Level 3 使用雙腕中點及已鏡像的畫面座標；右患側外滑只會令游標向右，左患側外滑只會令游標向左。
- Level 3 茶樓完整循環已驗證：中央停留拿取、向患側外滑、目標停留放置，正確計分。
- Level 4 不再以手腕絕對高度控制點心。向上移動必須同時出現患手前移及肘伸直；回到約 90° 肘屈曲起點時點心向下。
- 患側聳肩但沒有肘伸直時，點心不會向上，訓練模式會顯示「患側聳肩 · 請治療師即時糾正」。
- MediaPipe 深度 Z 與畫面 Y 均作前伸變化參考，以支援側坐桌旁及不同 iPad 角度；判定仍是技術提示，不代替治療師臨床觀察。
- 全站 Node 回歸 **84 passed、0 failed、3 skipped**；Level 4–6 技術驗證 **121/121**；標準遊戲 runner、iPad 1024×768 及 console error 檢查通過。

## 2026-08-18 — Level 4 實拍抖動與過早放置修正
- 按同一張枱、iPad 約一米前方的實拍片檢查後，確認原本控制器會把細微 landmark 抖動當成肘伸／肘屈，並在未接近完全伸直時過早完成放置。
- 肘角度改用最近 5 幀中位數平滑；相對起點少於 6° 的變化不會驅動點心，並須連續 3 幀確認後才視為真正開始伸手。
- 點心的垂直位置現在由平滑後的患側肘角度直接控制：肘伸直向上、肘屈曲向下；鏡頭方向只作方向紀錄，不再直接推動點心。
- 每節按校準起點推算患者的接近完全伸直角度；未達至少 95% 伸展進度時即使碰到目標亦不會放置，畫面只提示繼續伸直手肘。
- 離線快取版本已更新，避免 iPad 繼續載入舊控制器。
- 驗證結果：Level 4–6 技術驗證 **125/125**（Level 4 **48/48**）；追蹤回歸 **21/21**；inline scripts、service worker 語法及 diff formatting 全部通過。

## 2026-08-18 — 點心尺寸、分層位置及目標保護
- 按實機截圖縮小叉燒包、糯米雞、燒賣及蝦餃的活動物件尺寸，移除蝦餃原有過大的 1.45 倍比例。
- 點心起始位置改為高低錯落排列，增加上方空間利用，避免所有物件集中在同一水平線。
- 所有活動物件均加入目標保護區；普通點心及動物干擾物都不可生成在蒸籠／其他目的地之上。
- 擁擠畫面的 fallback 亦必須保留提示及目標保護，不會再以強行重疊方式生成。
- iPad 直向 820×1180 及橫向 1180×820 視覺檢查確認點心、標籤與蒸籠目標沒有遮擋。
- 驗證結果：Level 4–6 技術驗證 **125/125**、追蹤回歸 **21/21**；inline scripts 及 diff formatting 全部通過。

## 2026-08-18 — 手機相機預覽修正
- 手機直向遊戲時，相機由全螢幕背景改為右下角固定小預覽窗；MediaPipe 仍使用原始相機串流解像度。
- 加入 `webkit-playsinline` 及 runtime inline playback 設定，避免 iPhone 將相機影片切換成原生全螢幕。
- Service Worker 升級至 v8，確保裝置取得新版手機介面。

## 2026-08-18 — Level 3 每回合圖案輪換
- 茶樓飲茶每回合從燒賣、蝦餃、叉燒包及糯米雞抽出下一款；麻雀擴充至一至六筒；啤牌擴充至紅心、階磚、梅花及黑桃。
- 每次完成放置後才更新下一回合，活動物件與目的地會同步更換；中央拿取、向患側外滑及患側放置的動作流程不變。
- 抽選會排除上一回合的款式，避免連續出現同一圖案。
- 互動瀏覽器測試各主題連續運行 10 輪：全部物件與目的地配對正確、沒有連續重複、沒有 console error。
- iPad 1180×820 及手機 390×844 畫面已檢查；遊戲區完整貼合 viewport，沒有水平 overflow。
- Service Worker 升級至 v9，避免裝置沿用舊圖案池。

## 2026-08-19 — Level 6–7 夾仔輕按偵測修正
- 夾仔模式不再沿用 Level 5 的整手握合判定；改為專用拇指至食指／中指 aperture 訊號，容許兩指或三指操作低阻力夾仔。
- 校準以同一位使用者「放鬆打開」與「輕按」的相對差值建立個人門檻；所需差值及進入門檻均降低，毋須握拳或用力壓實。
- 保留 hysteresis 及 60 ms 穩定確認，避免相機抖動造成反覆誤觸；放鬆後會使用較低退出門檻正常放下。
- 手部 landmark 要求縮減至夾仔判定所需的拇指、食指、中指及掌部基準，減少工具遮擋無名指／小指時整體偵測失敗。
- 驗證結果：手勢追蹤回歸 **28/28**、Level 4–7 技術驗證 **126/126**、inline JavaScript 及 diff formatting 通過。
- Service Worker 升級至 v16，避免 iPad 繼續沿用舊夾仔偵測程式。
2026-08-19 — Level 4 release media privacy
- Replaced the three proposed scene GIFs with reproducible PIL-drawn illustrations generated by `tools/generate_level4_safe_gifs.py`.
- The bowling, bus-card and mahjong assets contain no photographs, captured video, identifiable people or QA recordings.
- Renamed the runtime assets from `*_real.gif` to `*_illustrated.gif` so the repository and audit trail describe their origin accurately.

## 2026-08-19 — Level 4 實景示範 GIF 及適應性進度（治療師確認制）
- **實景示範 GIF**：保齡球、巴士拍卡及洗麻雀改用已審視的實景 GIF（`img/advanced/level4_bowling_real_life.gif`、`level4_buspay_real_life.gif`、`level4_mahjongwash_real_life.gif`）。畫面內沒有人臉、沒有可識別人物、沒有商標。
- 常數更名為 `LEVEL4_GUIDE_ASSETS`（保留 `LEVEL4_SCENARIO_GIFS` 別名），活動庫縮圖及設定流程的示範圖同步更新；舊有 `*_illustrated.gif` 已從 `img/advanced` 移除並不再被引用，`tools/generate_level4_safe_gifs.py` 標示為已停用。
- `scripts/build-dist.sh` 加入三個 GIF 的存在性守門；`dist/public/offline-assets.js` 已包含三個 GIF，離線可用。
- **適應性進度**：新增獨立模組 `fthue-adaptive-progression.js`。級別次序為 Level 3 早期 → Level 3 後期 → Level 4 早期 → Level 4 中期 → Level 4 後期 → Level 5 → Level 6 → Level 7。
- 進階與退階同樣需要連續 **15** 次有效試作。有效成功累加成功連續數並清零失敗連續數；有效失敗或治療師確認的代償累加失敗連續數並清零成功連續數。
- 校準失敗、暫時追蹤中斷、遮蔽、相機錯誤、技術故障，或 landmark 信心不足的試作屬**無效**：既不累加亦不清零任何連續數，畫面顯示「追蹤／校準問題，本次不計」。
- 達 15 次時只顯示治療師參考卡（進階／退階），**軟件不會自動評估 FTHUE 級別，亦不會自行更改級別**。治療師須明確按「接受」或「不接受」；接受只更新程式內的訓練階段（供選遊戲用），不接受則維持級別，兩者都會重設連續數。最高／最低級別只顯示維持建議。
- 試玩模式不會出現臨床級別建議，只顯示中性的「試玩連續成功 x/15」練習進度。
- 訓練中顯示「有效連續成功 7/15」／「有效連續失敗 4/15」，沒有使用 emoji，繁體中文為主、研究英文介面有對應文字。
- **試作定義**：一次完成的任務循環（一次放置、一次抹淨玻璃、一次推保齡球、一次洗麻雀弧、一次拍卡、一次啤牌／衣物分類），絕不使用逐幀偵測；每個結果以 trial id 守門，最多只計一次。
- 已接上的完成事件：`transport_place`（茶樓／Level 3–4 前送放置）、`grasp_release`（Level 5–7 握放／捏放）、`level4_wipe`、三個獨立 Level 4 遊戲（經 `__level4GameRuntime.addScore`）、`cards_place`、`laundry_place`。尚未接上：煮食分步（`cookAdvance`，屬步驟非完整試作）、麻雀和牌／退回（`mjWinRound`／`mjUndo`，屬認知選擇）、插花擺放（`flowersUpdate`，無對錯判斷）。
- 原有代償重複兩次的暫停及降難度行為完全保留；所有私隱、離線及相機行為不變。
- **驗證結果**：`bash tools/checkjs.sh` 全部 OK（blocks 0–6）；`node --check service-worker.js` OK；`node --test tests/adaptive-progression.test.mjs` **18/18**；全套 `node --test tests/*.mjs` **125 項／122 通過／0 失敗／3 項為原有 skip**（同時修正兩項原有 cache 版本失敗）；`bash scripts/build-dist.sh` 產生 `dist/public` 120 files；`git diff --check` 通過。
- 無相機瀏覽器煙霧測試（headless，無人物截圖）確認：「有效連續成功 7/15」、無效試作保留連續數、15 次後出現治療師參考卡、接受後階段由 Level 5 更新至 Level 6 並重設連續數，`pageerror`／`console.error` 均為空。
- Service Worker 升級至 `fthue-rehab-v23-20260819-level4-real-life-gifs-adaptive`。


## 2026-08-19 Level 4 bedside preflight repair

- After the therapist marks the supported flexed start and extended end, Level 4 stays locked until three live, ordered 下方起點 → 上方終點 → 下方起點 checks complete. Participant-specific endpoint calibration remains sign-safe: flexed maps to progress 0 and extended to progress 1 even if the raw 2D elbow-angle sign is inverted.
- The calibration strip visibly shows the current raw 2D elbow angle (when tracked), normalised progress, exact recognised state (下方起點 / 伸肘中 / 上方終點) and the 0/3–3/3 verification count. Missing tracking, reversed order and stalled motion keep the game locked and show retry guidance. QA snapshots expose gameReady, preflight, verification and state fields.
- Wipe-window, wash-mahjong and bus-pay require preflight pass plus extension → maintained extension → outward arc; bus-pay additionally requires target dwell. Wipe coverage is wider (16×10 grid, broader active region, 1.80-cell brush) while an updated movement anchor prevents stationary jitter accumulating. Bowling releases on a clear valid flexion reversal after extension.
- Deterministic tests cover manual endpoint capture, three ordered cycles, inverted raw-angle direction, UI readouts, missing/reversed/stalled tracking, preflight gameplay lock, path wording and immediate bowling release. A flexion-return verifier bug was corrected so a genuine partial return can time out as stalled.
- Validation: node --test tests/*.mjs = 130 passed, 0 failed, 3 skipped; bash tools/checkjs.sh; node --check level4-elbow-calibration.js; node --check level4-three-games-module.js; bash scripts/build-dist.sh (120 files, 71M); and git diff --check all passed.
- Bedside caveat: software coverage is synthetic only. Confirm tracking, available elbow excursion and all three preflight cycles on the intended iPad, seating and lighting before clinical use. No real-person media was added or reviewed.


## 2026-08-19 Level 4 real-device repair (anchor lock, live camera, real mahjong)

**Root causes found in the shipped code (from the therapist's on-device numeric traces; no recording was opened):**
1. `evaluateEndpoints()` / `applyCandidate()` accepted a **support-only** calibration (`radial` / `depthZ`) when every elbow-intrinsic primary (`angle`, `spanRatio`, `worldSpan`) failed separation. On the real iPad the captured angle span was only 1–6°, so the two captures unlocked the games on wrist depth alone. Progress then snapped between 0 and 100, a flexed arm could read 1.00 and an extended arm 0.00, and the preflight reported "sequence reversed" repeatedly.
2. `angleRetention()` fell back to the raw, unqualified angle, so the outward arc silently paused (`arcExtensionGate .45`) and 巴士拍卡 could never register a tap.
3. There was no conflict detection between signals, no absolute per-frame angle-jump limit and no dropout hold: one 32° landmark glitch or a single lost frame changed the result.
4. 保齡球 released only after a large return excursion (peak−0.08 plus a per-frame drop), which felt delayed. 保齡球 (`#1b1f2b`) and 巴士拍卡 (`#dfe6e6`) painted an opaque full-canvas background over the live patient view. 洗麻雀 drew white numbered rectangles in a tidy pattern with no sound.

**A. Detection (level4-elbow-calibration.js)**
- Endpoints and sign are captured **once** per signal by the two therapist captures and then frozen (`buildSignLock`, `state.locked`). Preflight and gameplay can never re-invert, re-learn or auto-recapture; only an explicit new 標記 releases the lock.
- Canonical progress is forced by the clinical anchors: the flexed capture is exactly 0 and the extended capture exactly 1 (`anchorPriority ['angle','spanRatio','worldSpan']`, `anchorShare .72`, `anchorBound .22`, `anchorEndpointEpsilon .02`). There is **no dependence on anatomical full extension** — beyond the captured extension stays 1.
- `requirePrimarySignal`: at least one qualified elbow-intrinsic primary is mandatory. A depth-only or support-only capture is refused with stage `retry`, reason `no-primary-signal` and 「未量到手肘動作 · 請調整鏡頭角度」 plus the 45° side-view instruction. `angleRetention()` no longer falls back to an unqualified raw angle; the arc reports `arc-blocked-no-retention-signal` instead.
- World/depth can never overrule the anchor: a non-anchor signal disagreeing by more than `conflictTolerance .35` for `conflictFrames 10` is suppressed (`conflictReason = <key>-conflicts-angle-anchor`).
- Dropout / outlier robustness: `maxAngleStepDeg 30` replaces a whole glitch sample with the last accepted one (reported as `angle-glitch`), `dropoutHoldFrames 8` holds the last valid progress on a short tracking loss (`tracking-dropout-hold`) instead of failing the cycle, and `verificationReverseFrames 3` debounces reversal before "sequence reversed" is shown. Three clinically correct cycles now always pass the preflight.

**B. 點心 (index.html)** — the carry lane stores `bottomY = max(pickupY,targetY)` and `topY = min(...)`; the height is `bottomY + (topY-bottomY) * canonical progress`. X is locked to the lane. Flexion can therefore never move the item upward, even when the plate sits below the pickup slot.

**C. 保齡球** — release now happens on the first stable reversal or return (`peak >= .55` with a per-frame drop, `dropFromPeak >= .035` for 2 frames, or `dropFromPeak >= .06` immediately), so there is no perceptible delay. Pins topple on impact and settle. The live camera is drawn first (dim 0.30) and the alley is composited at `globalAlpha .62` over `rgba(27,31,43,.26)`.

**D. 巴士拍卡** — camera first (dim 0.22), bus interior and windows at `globalAlpha .62` over `rgba(223,230,230,.26)`, reader opaque. Flow is extend → hold extension → outward arc → reader dwell → one WebAudio 嘟. The arc uses the wrist lateral signal, and lateral excursion freezes reach rather than collapsing it to 0.

**E. 洗麻雀** — real Hong Kong tile faces from the existing `img/advanced/mahjong_atlas.png` through `__level4GameRuntime.drawMahjongTile` (procedural engraved-ivory fallback only if the atlas has not loaded); no white numbered cards and no new copyrighted or real-person media. Per-round Fisher–Yates shuffle with stable randomised positions, rotations, scales and pile order (`level4Prng`, `level4MahjongShuffle`), reshuffled every third valid wash step and on each new round. Procedural WebAudio clacks (filtered noise burst) fire only during an active valid wash, with a ≥90 ms rate limit in both the module and `playMahjongShuffleClack()`. The camera is the bottom layer here too (dim 0.26) with a translucent table.

**F. 抹窗** — unchanged and still enlarged: 16×10 grid, broader active region, 1.80-cell brush.

**G. Housekeeping** — service worker cache version bumped to `fthue-rehab-v25-20260819-level4-anchor-camera-mahjong`; nothing was committed, pushed or published.

**Validation**
- `bash tools/checkjs.sh` OK (blocks 0–6); `node --check level4-elbow-calibration.js`; `node --check level4-three-games-module.js`.
- `node --test tests/*.mjs` per file: adaptive-progression 18, cooking-level-guide 2, level4-bedside-preflight 4, level4-games-behavior 10, level4-independent-games 8, **level4-real-device-repair 25 (new)**, level4-stabilization-arc 12, level4-two-pose-calibration 13, level67-interactions 5, research-auth 14, tracking-regression 29, ui-layout 15 — 0 failures.
- New deterministic coverage: clinical anchors 0/1, frozen sign lock, support-only capture refusal, world/depth conflict suppression, single-frame 32° angle outlier, one-frame dropout hold, three-cycle preflight pass, shallow-range rejection, 點心 Y direction and jitter-free linearity, immediate bowling release and pin settling, arc block without a retention signal, no reach collapse from lateral motion, camera-first render order plus opaque fallback for all three scenes, mahjong disorder/shuffle determinism and clack throttling.
- `bash scripts/build-dist.sh` → `dist/public` 120 files; `git diff --check` clean.
- Camera-free browser QA (headless, synthetic canvas capture stream fed into the app's own video element, no real person): `qa_app_scenes_with_synthetic_camera.png` shows the patient layer visible behind 保齡球, 巴士拍卡 and 洗麻雀; `qa_real_mahjong_tiles_from_app.png` shows the real 筒/索/萬/東南中發 faces rendered by the shipped tile renderer.

**Real-device caveat** — all evidence above is synthetic. On the intended iPad, the therapist must still (1) place the camera roughly 45° to the side so the elbow angle separates the two captures, (2) confirm the calibration strip shows a qualified primary signal (no 「未量到手肘動作」), and (3) complete the three preflight cycles before clinical use.

### 2026-08-20 QA artifact relocation (security review remediation)

- The whole `qa/` tree (bedside/device captures, probes and visual-QA screenshots — 34 previously tracked files plus local ignored captures) was **moved out of the repository** to `/home/user/workspace/ych_rehab_qa_artifacts/qa/`, structure intact. Files were moved, never opened or copied, so participant/tester imagery is preserved untouched and was not inspected.
- Generated local review artifacts were moved to `/home/user/workspace/ych_rehab_qa_artifacts/review-notes/` (`interface_text_audit_20260812.md`, `level4_elbow_transport_findings_20260819.md`, `level4_stabilized_arc_findings_20260819.md`, `level4_two_pose_calibration_findings_20260819.md`, `progress_repaired_20260819.md`, `level4_preflight_handoff_20260819.txt`, `qa_level4_transport_debug.mjs`). The camera-free synthetic render harness and its screenshots now live in `/home/user/workspace/ych_rehab_qa_artifacts/synthetic-render-qa/`.
- `git rm -r --cached qa` removed all 34 tracked QA paths from version control (staged only; nothing committed, pushed or published). Only runtime source, tests, tools, docs and assets remain in the repository.
- `.gitignore` now documents the external QA location and keeps `qa/`, `qa_*/` and generated findings/handoff/audit markdown ignored as a safety net.
- `tools/visual_qa_login.mjs` writes to `/home/user/workspace/ych_rehab_qa_artifacts/qa/research-auth` (override with `QA_OUT_DIR`) instead of a repository path.
- `scripts/build-dist.sh` gained two hard guards: the build fails if `qa/` exists inside the repository, and if any `qa` / `user-recordings` / `*-recording-recheck` path appears in `dist/public`. `qa` was also added to the banned-path list.
- No test or build step referenced `qa/`, so the test suite is unaffected. Historical `qa/...` mentions in earlier progress entries now refer to the external artifacts directory.
- Re-validation after the move: `bash tools/checkjs.sh` OK; `node --check` OK for both Level 4 modules, `tools/visual_qa_login.mjs` and `service-worker.js`; `node --test tests/*.mjs` 155 passed / 0 failed across 12 files; `bash scripts/build-dist.sh` → `dist/public` 120 files with no QA path present; `git diff --check` clean.

### 2026-08-20 Level 4 真機失敗修正 v26（五段錄影逐格分析）

治療師在私人預覽用真機測試 v25，**五段錄影全部失敗**。錄影只在倉庫外分析（`/home/user/workspace/ych_rehab_qa_artifacts/new-recordings-20260820/`，抽格 2 fps + debug 面板裁圖），任何病人影像都沒有進入倉庫或 `dist/`。下表只保留 app 自己 debug 面板顯示的數字。

| 錄影 | 遊戲 | Debug 狀態 | 觀察數字 | 失敗關口 | 畫面 |
|---|---|---|---|---|---|
| 1 | 抹窗 | `stage ready · preflight-passed`、`weights angle 0.72 / radial 0.00`、驗證 3/3 | 肘角 80.9→175.5→99.4→145.8°，**進度全程 1.00 / 上方終點** | 標記幅度遠細於實際活動幅度 → 上限飽和，永遠見不到屈肘 | 鏡頭底層正常、清潔 16% |
| 2 | 直線遊戲 | `verification-reversed` / `verification-await-extension`、`weights spanRatio 0.72`、`no separation: angle Δ10.76` | 進度 16/33/49/89/92/100% 與肘角完全脫節，驗證 0/3 | 肘角差 10.76° < 12° → 改由 `spanRatio` 主導 → 非單調 → 永久「次序反轉」 | 鏡頭正常 |
| 3 | 弧線遊戲 | 驗證 1/3→2/3 | **反轉**：87.3°→100%，152.9/155.5/157.7°→0% | 兩次標記次序／透視倒轉，方向被凍結 | 鏡頭正常 |
| 4 | 洗麻雀 | `verification-await-extension`→`verification-reversed`、遊戲鎖定 | 138–172° 都是 0%，114.8° 只有 7% | 下限飽和 + 反轉 | 真麻雀牌面正常 |
| 5 | 點心 | `verification-await-extension` + 次序反轉、`no separation: spanRatio Δ-0.04 / worldSpan Δ-0.08`（負值＝標記倒轉） | 94–144° 全部 0%、下方起點、驗證 0/3 | 反轉 → 永遠拎唔起點心 | 鏡頭＋點心正常 |

**根因（四項，全部有錄影數字支持）**

1. **弧線凍結會鎖死進度。** 伸肘本身會令手腕側移，`arcInstant` 一過 0.07 就把 reach 凍結在當時的數值，之後每一格再凍結一次 → 抹窗停在 1.00、點心／洗麻雀停在 0.00，而肘角其實在 80° 範圍內來回。**修正**：伸肘弧出時不再凍結，而是改為只用肘角錨點計算（`arcAnchorOnly`）——側移只影響 `spanRatio`/`worldSpan`/`radial` 等全臂投影訊號，不影響肘關節角度。原本的凍結只保留給完全沒有肘角錨點的情況。
2. **標記次序／透視倒轉被當成合法方向。** 肘角在解剖上是單調的（屈曲細、伸直大），所以現在對 `angle`/`spanRatio`/`worldSpan`/`radial` 做**解剖定向**（`angleAnatomicalOrientation`）：屈曲永遠是 0，伸直永遠是 1，`depthZ` 保留拍攝時的方向。定向只做一次，之後照樣凍結，不會自動反轉或重新標記。
3. **標記幅度細過實際活動幅度 → 飽和。** `rangeExpansion`：中位數濾波後連續 4 格超出上端才擴闊上端，上限為標記幅度的 4 倍及 180°，**下端（屈曲錨點）永不移動**，所以 flexed = 0 的臨床錨點保持不變；單格 landmark 跳格不會擴闊。
4. **投影訊號取代了肘角。** `requireAngleAnchor`：只要兩次標記都量到肘角，肘角就必須是錨點；肘角差 ≥5°（`angleCaptureFloorDeg`）可先作暫定錨點，但要靠真實活動幅度（`minLiveExcursionDeg` 12°）才計驗證週期（`verification-await-range`，不算失敗）；若肘角量到但完全分不開而其他訊號分得開，直接拒絕校正（`angle-no-separation`，指示把 iPad 移到患側約 45° 再重新標記），不會靜靜地解鎖一個與手肘無關的遊戲。

**改動檔案**
- `level4-elbow-calibration.js` — 解剖定向 + 範圍擴闊 + 肘角優先錨點 + 弧線改為錨點主導；新增 snapshot 欄位 `oriented`/`provisional`/`expansion`/`anchorRange`/`anchorRangeReady`/`arc.anchorOnly`；新增指引 `angle-no-separation`、`verification-await-range`。
- `index.html` — 床邊 debug 行加上 `oriented`、`range`（未夠會標示）、`widened`、`arc anchor-only`。
- `service-worker.js` — cache version → `fthue-rehab-v26-20260820-level4-anatomic-anchor-arc`（`tests/adaptive-progression.test.mjs`、`tests/tracking-regression.test.mjs` 同步更新）。
- `tests/level4-recording-replay.test.mjs`（新，13 個測試）— 只用錄影中肉眼可見的數字重播五段軌跡，沒有任何影像或病人資料。
- `tests/level4-two-pose-calibration.test.mjs`、`tests/level4-real-device-repair.test.mjs`、`tests/level4-bedside-preflight.test.mjs`、`tests/level4-stabilization-arc.test.mjs` — 四個舊測試原本斷言「凍結倒轉方向」及「投影訊號可以做錨點」，已按新的臨床規則改寫。

**驗證**
- `bash tools/checkjs.sh` OK；`node --check` OK（兩個 Level 4 模組、`service-worker.js`）。
- 逐檔 `node --test`：adaptive-progression 18、cooking-level-guide 2、level4-bedside-preflight 4、level4-games-behavior 10、level4-independent-games 8、level4-real-device-repair 25、**level4-recording-replay 13（新）**、level4-stabilization-arc 12、level4-two-pose-calibration 13、level67-interactions 5、research-auth 14、tracking-regression 29、ui-layout 15 = **168 pass / 0 fail**。
- 無鏡頭瀏覽器煙霧測試：頁面載入 0 個 console／page error。
- `bash scripts/build-dist.sh` → `dist/public` 120 files / 76M；`git diff --check` clean。沒有 commit、push 或 publish。
- Final verification: full Node suite 175 total / 172 pass / 0 fail / 3 skip; combined iPad+new iPhone recording replay 17/17; `tools/checkjs.sh`, `git diff --check`, and `scripts/build-dist.sh` passed. Built public package was checked for absent QA/recording media.

## 2026-08-21 Level 4 v31 hands-free automatic calibration and tabletop cycles

- **v31 hands-free capture:** 新增「自動標記起點及終點 / Auto mark start & end」。按下後先有 3 秒治療師撤離倒數；倒數期間不接受姿勢或 endpoint sample。其後鎖定患側肩／肘／腕的肩位置、上／前臂比例與畫面 aspect；姿勢遺失、stale frame、重覆 decoded-frame generation、其他人／手進入造成的 identity jump 都會 fail-closed，清除未完成的穩定 credit，不會悄悄換人。
- **抗抖動而非窄角度門檻：** auto hold 使用 15-generation rolling window，至少 8 個 distinct fresh inlier generations；以 rolling median、MAD（≤3°）、10–90% trimmed span（≤9°）、sustained-drift slope（≤0.35°/frame）判定。孤立離群值（離 median 超過 `max(6°, 3×MAD)`）只拒收該 sample，不會清空整個 hold；空間／subject lock 仍是獨立嚴格要求。每 phase timeout 約 20 秒；起點後必須離開至少 8°，終點以遠端 peak ±3° 的穩定 hold 完成，並需 endpoint separation ≥8°。candidate pair 在 controller 外完成後才以原子 `capturePair` 寫入，因此自動失敗永不覆寫既有 manual/controller endpoints。
- **固定臨床意義：** 只以 2D elbow angle 直接 signed mapping：屈肘 supported start = 0（畫面下／起點），伸肘 forward = 1（畫面上／前方）。不重新定向 endpoints、不融合其他 movement signals、不重設 preflight cycles；fresh decoded generation 是唯一可前進 state 的來源。
- **最終五款 Level 4 循環：** 點心、保齡球只接受「屈肘開始 → 伸肘向上／向前 → 真正屈肘返回」才可重新開始；抹窗為肘伸到上緣後以**肩水平外展**由左至右清掃；洗麻雀為肘伸向前後以肩水平外展進入順時針洗牌；巴士為肘伸向上拍卡、肩水平外展把卡由左至右帶回起點、再屈肘返回才可下一輪。三個 path game 的 lateral phase 不會凍結、覆寫或反轉 elbow vertical coordinate。點心與保齡球完全不讀取、顯示或 gate shoulder horizontal-abduction。肩屈曲／肩高度／elevation 已完全排除於 Level 4 calculation、UI、gate、calibration 及 scoring。
- **老人家可讀 UI：** patient-facing calibration strip 只保留大字的已記錄屈肘起點角度、已記錄伸肘終點角度，以及（只限 path games）肩水平外展 range/state；倒數／hold 顯示單一簡單指令。raw/filtered angle、generation、identity lock、MAD/span、rejections、candidate separation 等轉入預設關閉的「治療師詳細資料 / Therapist details」。`render_game_to_text` 和 QA bridge 保留完整 diagnostics。
- **版本與離線：** `LEVEL_APP_BUILD` 及 service-worker cache 升級為 `v31-20260821-hands-free-auto-calibration`；`dist/public` 已重建（121 files，76M）。
- **驗證：** `tools/checkjs.sh`、相關 `node --check`、`git diff --check` 均通過；完整 `NODE_PATH=/home/user/node_modules node --test tests/*.mjs` 為 **151 total / 148 pass / 0 fail / 3 skip**。新增 deterministic auto calibration（noisy stationary inliers + isolated outliers、sustained drift、identity jump、stale/pose loss、increasing/decreasing endpoint order、atomic pair/manual fallback）、vertical-axis、及全部五款 ordered-cycle coverage。Level 4–6 technical runner source 和 rebuilt dist 均為 **185/185**（L4 107、L5 40、L6 31）。
- **Browser QA artifacts（repo 外）：** `/home/user/workspace/ych_rehab_qa_artifacts/level4-auto-calibration-v31/` 保存 source 及 dist 的 iPhone 390×844 countdown/completed calibration、iPad portrait calibration、及 iPad landscape 點心／保齡／抹窗／洗麻雀／巴士各 phase screenshot 和 JSON/log；所有畫面 `detailsOpen:false`、無 horizontal overflow、browser errors 空白。
- **真實裝置限制：** 附送的 8.87 秒 1920×1080/29.97 fps 影片只作為 UI／場景及「靜止讀數會波動」問題的視覺檢查；沒有可安全分離並儲存的逐幀 MediaPipe landmark/raw-angle trace，故不把其當成精確 jitter measurement，也沒有把影片或 extracted media 放進 source、dist 或 cache。上述 robust thresholds 由合成的 noisy/outlier numeric regressions 保護，仍必須以目標 iPhone/iPad、患側 45° 枱面擺位、光線、衣物遮擋和個別可動範圍完成床邊確認；姿勢模型不能保證區分所有治療師／病人遮擋情況，identity lock 會寧願 retry 而不換人。

## 2026-08-21 Level 4 v32 patient-anchor and ordered-sweep release blockers resolved
- **Pre-button identity anchor:** automatic calibration now keeps a private rolling buffer of six distinct fresh affected-side shoulder/elbow/wrist signatures before the auto button can begin. The robust signature contains shoulder position, arm scale/geometry, selected side, and image aspect. Pressing auto freezes that pre-withdrawal signature; post-countdown frames must match it. A first post-countdown therapist/other arm can never create or rebase a lock. No anchor gives the clear retry message to keep the patient alone/in frame and wait briefly; no controller endpoint changes occur.
- **Robust hold settings retained:** 15-frame window, at least 8 accepted inliers, MAD <= 3 degrees, 10–90% trimmed span <= 9 degrees, drift <= 0.35 degrees/generation, isolated outliers excluded rather than resetting a hold. Auto requires an 8-degree deliberate/stable separation and commits both endpoints atomically.
- **Ordered wipe direction:** the wipe game admits fog clearing only for a fresh, increasing screen-X sweep after the elbow-forward milestone. Fresh reverse or stationary X frames only refresh the non-credit anchor; they cannot clear fog. Dim sum and bowling remain elbow-only; wipe, mahjong, and bus retain their path-only horizontal row and ordered guidance.
- **Patient/UI and diagnostics:** generic/linear screens hide the shoulder-horizontal-abduction row and any lateral wording; path games show the readable row only. Bedside diagnostics and `render_game_to_text` now include auto phase, stable count, countdown, rejection, candidate separation, and pre-anchor availability/frame count/frozen state. Therapist details remain collapsed.
- **Version/offline:** `LEVEL_APP_BUILD` and service-worker cache are `v32-20260821-patient-anchor-ordered-cycles` / `fthue-rehab-v32-20260821-patient-anchor-ordered-cycles`; `dist/public` rebuilt with current offline manifest.
- **Validation:** deterministic auto tests cover countdown, duplicate generations, noisy hold/outlier tolerance, both endpoint directions, sustained drift, pre-anchor absence, first post-countdown therapist mismatch, later identity jump, stale/pose-loss reset, timeout, atomic pair and manual fallback. Ordered-cycle tests cover reverse wipe non-credit plus increasing-X credit. Final source and dist technical validation each reported 185/185 pass; browser QA artifacts are outside the repo in `/home/user/workspace/ych_rehab_qa_artifacts/level4-auto-calibration-v31/` (v32-source/v32-dist), covering iPhone portrait and iPad portrait/landscape states.
- **Physical-device limitation:** synthetic QA validates deterministic 2-D landmark contracts and responsive Chrome rendering only. A therapist must still verify supported tabletop positioning, affected-arm selection, real camera/mirror placement (including ~45-degree hemiplegic-side iPad placement), landmark stability, and the conservative identity thresholds on the intended iPhone/iPad Safari/Chrome before clinical use. No patient recording, upload, network service, storage, or new permission was added.
- **Final v32 sign-off rerun:** `tools/checkjs.sh`, relevant `node --check`, `git diff --check`, and the full Node suite completed cleanly: 155 tests, 152 pass, 0 fail, 3 intentional skips. Final source and `dist/public` technical runner reruns each passed 185/185. Final source and dist browser matrix reruns each passed 17/17 checks with no browser errors.

## 2026-08-24 Level 4 v33 hands-free torso continuity and horizontal-range calibration

- **Selected arm is fixed anatomically:** the selected-left path always reads Pose indices 11/13/15 and selected-right always reads 12/14/16. Mirror mode changes only the drawn/display X coordinate, never the anatomical indices. A missing selected shoulder–elbow–wrist triplet now reports `selected-arm-lost`; it neither reads nor substitutes the opposite arm.
- **Continuity lock repaired:** automatic calibration no longer treats selected-arm shoulder/elbow/wrist geometry as identity. The frozen pre-start anchor and every auto-capture sample use both shoulders’ midpoint plus hip midpoint/torso scale when visible (shoulder span is the fallback scale only when hips are table-occluded). Normal forearm foreshortening or extension therefore stays eligible. Missing torso or a materially moved/replaced torso fails closed as `torso-moved/person-changed`; a bare therapist hand cannot establish an anchor. Selected-arm loss, stale frames and duplicate generations clear uncommitted hold credit.
- **Hands-free phases:** one Auto Start action still starts the withdrawal countdown. Dim sum and bowling now atomically commit after stable supported flexion followed by stable extension. Wipe, mahjong and bus add one hands-free `keep-elbow-extended-and-move-outward` phase: after the stable extension endpoint, a fresh, stable deliberate shoulder-horizontal-abduction range is collected while the elbow remains within its extension tolerance, then flexed/extended/horizontal baseline/end are committed together. Timeout, cancel and three explicit manual fallback markers remain available; no therapist confirmation is needed between automatic phases.
- **Signal separation and display:** the horizontal range is normalized only for path-game X after extension and cannot alter the elbow progress/Y map. Linear games do not enable, show or consume it. The camera/canvas now visibly draws only the selected shoulder–elbow–wrist chain and labels `Tracking patient’s LEFT/RIGHT arm`; patient-facing values say “Captured” rather than live joint numbers, while numeric diagnostics remain in collapsed therapist details.
- **Reasons and test coverage:** guidance includes `selected-arm-lost`, `torso-moved/person-changed`, `frame-stale`, `hold-flexed`, `extend-and-hold`, and `keep-elbow-extended-and-move-outward`. New deterministic coverage in `tests/level4-handsfree-v33.test.mjs` covers mirror/anatomical indices, opposite-arm exclusion, arm-geometry continuity, torso replacement, hand-only rejection, selected-arm loss, linear versus path phase completion, duplicate/stale protections, and horizontal/elbow signal independence. Existing ordered-cycle, generation and axis tests were updated for the explicit horizontal fallback endpoint.
- **Cache/build:** app build is `v33-20260824-handsfree-torso-continuity-r2`; service-worker cache is `fthue-rehab-v33-20260824-handsfree-torso-continuity-r2`. `dist/public` was rebuilt after validation (121 files, 76M).
- **Validation:** focused Level 4 controller/cycle tests passed 41/41. `bash tools/checkjs.sh`, `node --check level4-elbow-calibration.js`, `node --check level4-three-games-module.js`, `node --check sandbox/level4-6-technical-validation/run-level4-6-technical-validation.mjs`, `git diff --check`, and the full `node --test tests/*.mjs` suite all passed (162 total, 159 passed, 0 failed, 3 intentional skips). The source and rebuilt-dist Level 4–6 technical runner each passed **185/185** (L4 107, L5 40, L6 31); final reports/results are outside the repo at `/home/user/workspace/ych_rehab_qa_artifacts/v33-source-final9/` and `/home/user/workspace/ych_rehab_qa_artifacts/v33-dist-final/`.
- **Browser QA:** synthetic left-arm path-game calibration at iPad landscape (1180×820) and portrait (820×1180) completed with no page errors; the selected-arm label, selected-chain overlay, path horizontal endpoint and calibration panel were all visible and panel bounds remained inside the game stage. Artifacts are outside the repo at `/home/user/workspace/ych_rehab_qa_artifacts/v33-browser/`.
- **Physical-device limitation:** all new identity/range evidence is synthetic landmark/browser QA. Before clinical use, a therapist must confirm target iPad Safari/Chrome camera framing, both shoulders and (where possible) hips, selected shoulder–elbow–wrist visibility throughout the supported tabletop movement, patient-specific extension and outward range, clothing/occlusion tolerance, and the conservative torso continuity thresholds. No patient media, deployment, publish, push or commit was performed.
## 2026-08-24 — v34 Level 4 calibration recovery and current-frame capture
- Real-device recording showed a live selected-arm overlay while Bowling and Mahjong remained `NOT READY`; no endpoints had committed, so game objects correctly stayed locked at progress 0.
- Patient continuity now uses the non-selected shoulder as its admission anchor. The moving affected shoulder, intermittent hip visibility and apparent arm/torso scale are diagnostic only, preventing ordinary supported reach from being labelled as a person change.
- A `torso-moved/person-changed` automatic-calibration retry now invalidates the stale frozen torso lock and requires six new ordinary fresh patient frames before another automatic attempt. Previously committed manual endpoints remain untouched.
- Manual fallback now closes the decoded-frame/inference race by inferring and admitting the exact visible generation before marking. If current-frame inference fails, it shows a waiting message and does not inject an arm-less controller packet or mutate endpoints.
- Added deterministic regressions for replacement-anchor recovery, exact-current-frame manual capture, and non-mutating inference failure.
- Build/cache identifiers moved to `v34-20260824-calibration-recovery-current-frame`.

## 2026-08-24 — v35 Level 4 automatic launch and simplified fallback
- Level 4 calibration now begins without a therapist button press. Six distinct fresh frames first establish the selected patient's stable torso and affected-arm context; only then does the existing three-second withdrawal countdown start.
- Dim sum and bowling collect flexed then extended holds automatically. Wipe, mahjong and bus automatically add the horizontal-abduction hold before atomically committing all endpoints.
- Normal hands-free setup hides the retry and manual controls. After cancellation or a retry state, concise fallback controls appear: `屈肘 / Flexed`, `伸肘 / Extended`, and, when applicable, `外展 / Outward`, plus `重試自動偵測 / Retry auto`.
- Selected anatomical side, mirror handling, torso continuity, stale-frame protection, duplicate-generation idempotence and opposite-arm exclusion are unchanged.
- Build/cache identifiers moved to `v35-20260824-handsfree-auto-start`; the source manifest and rebuilt public package are aligned.
- Validation passed: focused Level 4/UI suite 49/49; full Node suite with no failures; source and rebuilt-dist technical runner 185/185 each; syntax, deterministic build and `git diff --check`. iPad landscape browser QA completed a three-endpoint path calibration with no setup click and verified the simplified cancelled-state fallback, with no page errors or horizontal overflow.
- Physical-device bedside validation is still required for actual iPad/Samsung Tablet Chrome camera tracking, occlusion, lighting and patient-specific movement range.

## 2026-08-25 — v38 Level 2–4 clinical remap, exact shoulder targets, and Tsuen Wan photo cards

- **Final clinical mapping:** all tabletop-supported activity is now visible only under FTHUE Level 2. This includes the inherited bilateral towel/affected-side slide and the former supported elbow-extension / horizontal-abduction games (dim sum, wipe-window, bowling, mahjong wash and bus pay). Level 3 is active shoulder flexion to therapist-selected 30°/40°/50° targets. Level 4 is active shoulder flexion to therapist-selected 60°–180° targets in 10° steps. Level 4 contains no supported/tabletop mode.
- **OT selection only:** the landing page and target setup state that an occupational therapist must select the FTHUE level. The software does not diagnose or automatically assign FTHUE levels. The target selector starts before camera tracking and is explicitly labelled as a camera-estimated training setting, not goniometry or FTHUE classification.
- **Hands-free shoulder controller:** added `shoulder-flexion-controller.js`. It locks the selected anatomical arm (left 11/13/15 or right 12/14/16), uses world landmarks when available and an aspect-corrected trunk-to-upper-arm estimate otherwise, never swaps indices for mirror display, and fails closed on stale frames, duplicate generations, selected-arm loss, torso discontinuity, visible shoulder hike or trunk lean. No therapist capture/confirm button is used for Level 3/4.
- **Exact per-object state machine:** every Level 3/4 object uses a deterministic-random start from `{0°,10°,20°}` with no immediate repeat when alternatives exist. The controller waits for a stable estimate near that start, then admits motion to the selected target. A stable target hold arms completion; a stable return to the required start range is required before the next repetition and selects the next start. Diagnostics/results record selected start/target, baseline estimate, current/peak camera estimate, target state and repetitions.
- **Practical single-tablet setup:** Level 2 guidance uses a stable upright tablet at the affected-side front-oblique view around 45°, far enough to include selected shoulder/elbow/wrist and tabletop path. Level 3/4 guidance uses landscape/upright on a stable stand at affected-side anterior-oblique 30–45°, screen tilted toward the patient, lens near shoulder height, full trunk and moving arm visible, non-affected arm outside the tracking zone and therapist stepping away. Exact sagittal ROM requires a separate lateral camera/device or therapist goniometry.
- **Selected-side-only Level 2 bilateral control:** the physical activity remains bilateral (the unaffected hand may guide), but camera control reads only the selected affected wrist. The opposite arm cannot substitute after selected-side loss.
- **Tsuen Wan photo-card activity:** added six optimized local JPEG objects/targets (Chuen Lung Street, Tsuen Wan Market Street, downtown street scene, skyline, Tsuen Wan Plaza and Tak Wah Park) to Levels 2–4. All are offline-ready Wikimedia Commons images (17–99 KB after optimization). `image-sources.json` records title, author, license, license URL and Commons source URL; the landing-page Credits/Image sources panel links to it. The original requested Market Street URL could not be fetched, so the verified CC BY-SA 4.0 `Tsuen Wan Market Street in February 2024` Commons image by 姒姓賢寧 was used instead.
- **Versions/build:** app/service-worker/manifest identifiers are `v38-20260825-tsuenwan-photo-targets`; `scripts/build-dist.sh` now copies `shoulder-flexion-controller.js` and `image-sources.json`. Final `dist/public` contains 129 files / 76 MB. No QA or user recording path is present in the build.
- **Deterministic coverage:** added `tests/shoulder-flexion-levels.test.mjs` and `tests/tsuenwan-photo-assets.test.mjs`; updated Level 2 mapping, cache, layout, safety and selected-side expectations. Coverage includes exact target/start sets, seeded non-repeat starts, wrong-start waiting, hands-free auto admission, stable target/return, camera angle geometry, selected-side/mirror correctness, opposite-arm exclusion, stale/duplicate/pose-loss fail-closed behavior, compensation guards, photo paths/size/credits and offline packaging.
- **Final verification:** `tools/checkjs.sh`; `node --check` for the shoulder controller, both preserved supported-tabletop modules, service worker and technical runner; full `node --test tests/*.mjs` = **178 total / 175 pass / 0 fail / 3 intentional skips**; `scripts/build-dist.sh`; and `git diff --check` all passed. Updated source and final rebuilt-dist technical validation each passed **211/211** (Level 2: 106, Level 3: 20, Level 4: 20, Level 5: 40, Level 6: 25), with no runtime errors.
- **Browser QA:** iPad portrait 820×1180 and landscape 1180×820 covered the Level 4 exact target selector, Level 3 hands-free random-start readiness, selected-arm/trunk overlay, photo-card objects/targets, calibration panel bounds and horizontal overflow. No page/console errors or horizontal overflow. Artifacts are outside the repo at `/home/user/workspace/ych_rehab_qa_artifacts/v38-browser-final/`; technical reports are at `/home/user/workspace/ych_rehab_qa_artifacts/v38-source-final2/` and `/home/user/workspace/ych_rehab_qa_artifacts/v38-dist-postbuild/`.
- **Limitations:** all motion validation remains synthetic. The 30–45° anterior-oblique view supports practical game feedback but not medical-grade sagittal ROM. Bedside OT validation is still required for target iPad/Samsung hardware, clothing/occlusion, framing, world-landmark availability, tolerance of start/target holds, and safety thresholds. No commit, push, publish or deploy was performed.

## 2026-08-25 — v45 Level 3/4 continuous shoulder-flexion feedback

- **Shoulder-only interaction:** Level 3 and Level 4 now bypass the legacy virtual pickup, grasp/release, cursor-contact, stillness and dwell gates. The patient may keep holding the chosen object or the 1 lb stick while shoulder elevation alone drives the on-screen object.
- **Continuous movement feedback:** the active object moves vertically with fresh selected-arm shoulder progress and the patient display shows the current camera-estimated lift in degrees. A target is scored once after reaching the prescribed height; return toward the current randomized start re-arms the next repetition.
- **Larger targets:** Level 3/4 game objects and target zones were enlarged for clearer tablet viewing while preserving the existing Tsuen Wan photo-card theme.
- **Safety boundary:** tracking remains restricted to the selected anatomical affected arm and retains stale-frame, replay, selected-arm-loss, torso-continuity and compensation safeguards. The degree display is movement biofeedback, not clinical goniometry or automatic FTHUE classification.
- **Version/build:** app, manifest and service-worker identifiers are aligned at `v45-20260825-live-shoulder-angle`.
- **Validation:** full Node suite passed **191 total / 188 passed / 0 failed / 3 intentional skips**. `tools/checkjs.sh`, relevant `node --check`, and `git diff --check` passed. Source Level 3 portrait and Level 4 landscape browser QA plus rebuilt-dist Level 4 landscape QA showed live degree feedback, full target progress, no page errors and no horizontal overflow.
- **Clinical limitation:** physical bedside testing remains required to judge camera-angle bias, real affected-arm occlusion, safe object/stick grasp, compensatory trunk or shoulder movement, and whether the displayed estimate is understandable and motivating for each patient.
## 2026-08-25 — v46 Level 3/4 shoulder-detection repair completion

- Level 3/4 calibration now requires Pose readiness; Hand Landmarker success cannot admit a shoulder game when Pose failed.
- The selected anatomical affected arm is locked, older/duplicate generations are rejected, and no opposite-arm fallback is allowed.
- A stable participant-specific camera baseline maps resting posture to 0°; the overhead span remains reachable through 180° despite a non-zero image-plane offset.
- Movement is explicitly ordered as `await-start → outward → await-return`. Invalid frames clear partial dwell, and a repetition/score is committed only after return.
- Level 3/4 objects are larger and move directly from the same normalized shoulder progress used by endpoint detection. Legacy virtual pickup, grasp, hand-cursor, stillness and release gates are bypassed.
- The patient view shows approximate live lift in degrees. Ordinary redraws between Pose inferences retain the last valid fresh reading; stale camera, selected-arm loss, side mismatch and safety failures still show paused and remain fail-closed for scoring.
- Validation: `tools/checkjs.sh`, relevant `node --check` commands and `git diff --check` passed. The full Node suite passed **195 total / 192 passed / 0 failed / 3 intentional skips**. Source and rebuilt-dist Level 2–6 technical validation each passed **211/211** (Level 2: 106, Level 3: 20, Level 4: 20, Level 5: 40, Level 6: 25). The rebuilt public package contains 135 files / 84 MB with aligned v46 app, manifest and service-worker markers; no MOV/MP4 or private inspection path is present.
- Browser QA: synthetic iPad portrait Level 3 and iPad landscape Level 4 flows confirmed patient-specific baseline capture, start acquisition, continuous object motion, visible live degrees, target feedback, and scoring only after return. In the exact Level 4 90° case, the object moved from canvas Y 640 to Y 279, displayed approximately 90°, kept the score at 0 at the target, then recorded one repetition and score 10 after return. Source and rebuilt dist had no console errors or horizontal overflow.
- Remaining limitation: the camera value is an approximate tablet-view movement estimate, not goniometry. Final bedside testing must confirm camera angle, full shoulder/elbow visibility, occlusion tolerance, and the participant's safe range.
# v49 production hardening

- Public and offline builds now remove all embedded browser QA automation hooks, including synthetic pose input, virtual time control and `window.__qa`.
- The source build retains these hooks for automated regression testing, while release guards fail if any QA-only entry appears in `dist/public`.

## 2026-08-26 — v51 fixed 0° shoulder start and Level 5 affected-hand grasp/release

- Level 3 and Level 4 repetitions now always begin and return to the participant-specific camera baseline labelled 0°. The former 10°/20° randomized starts and related instructions were removed; therapist-selected target and hold options are unchanged.
- Level 5 Hand Landmarker now requests up to two hands and admits only the configured anatomical affected side. An opposite, assisting, or therapist hand cannot silently replace the affected hand; uncertain handedness fails closed.
- Level 5 grasp/release accepts two visibly curled fingers for grasp and two visibly reopened fingers for release even when reach-related foreshortening shifts the personalized aggregate score.
- Short tracking gaps may preserve the held object visually, but stale landmarks cannot accumulate pickup or release dwell.
- App, manifest, and service-worker identifiers are aligned at `v51-20260826-zero-start-level5-grasp`.
- Validation passed: full Node suite 208 total / 205 passed / 0 failed / 3 intentional skips; source technical validation 211/211; JavaScript syntax and `git diff --check` passed.
- Physical iPad/Samsung bedside testing remains necessary for partial hemiparetic hand visibility, crossed hands, therapist hand entry, camera handedness classification, two-hand inference performance, lighting, and occlusion during reach.

## 2026-08-26 — v52 Level 5 right-hand label correction

- Corrected a regression that inverted MediaPipe Hand Landmarker labels for the raw, unmirrored camera frames used by inference. CSS mirroring now affects display coordinates only.
- Right and left affected-hand selections both retain strict selected-side admission; missing handedness and opposite-hand-only detections still fail closed without falling back to a therapist or unaffected hand.
- Added deterministic tests for raw-camera right/left labels, explicitly mirrored inference pixels, and fail-closed opposite-hand rejection.
- App, manifest, and service-worker identifiers are aligned at `v52-20260826-right-hand-label-fix`.
## 2026-08-26 Level 2 outward shoulder-horizontal-abduction game v55

- The easier Level 2 activity now matches the supplied reference: supported affected forearm starts at midline and slides outward toward the affected side.
- The selected anatomical affected wrist directly drives one large game object. The old contact, dwell, virtual pickup, grasp and release gates are bypassed.
- Reaching the outward target gives immediate positive feedback and scores once. Returning to midline only rearms the next repetition and is not labelled as a separate training movement.
- The harder Level 2 forward-reach-then-circle activity remains available, with no duplicate games added.
- Build markers aligned to `v55-20260826-level2-outward-abduction`.
## 2026-08-26 — v59 Level 2 real supported-slide tracking

- The bedside recording showed one valid outward repetition, followed by repeated full supported slides that stayed visually at the midline because the controller's fixed elbow-to-wrist displacement ratio rejected real camera perspective and forearm geometry.
- Level 2 now drives progress from the selected affected wrist relative to the torso and affected-side outward axis, matching the original simple tabletop wipe interaction. The selected elbow must remain visible but no longer blocks progress or controls the object.
- Selected anatomical side, torso-relative normalization, mirror invariance, missing-landmark fail-closed behavior, generation replay protection, one-score-per-outward endpoint, and return-to-midline re-arming remain intact. Elbow-only movement still produces zero progress.
- Added a deterministic recording-like regression in which the wrist moves outward while elbow image displacement remains small.
- Release identifiers advanced to `v59-20260826-level2-real-slide-tracking`.

## v60 Level 2 midline and natural-sway repair
- Level 2 baseline now accumulates only while the selected affected wrist is at the body midline; an outward starting pose clears pending samples and prompts the patient to return to centre.
- Natural small trunk sway near the outward endpoint is admitted with `maxTorsoLean: .24`; genuine larger sustained lean and torso translation remain fail-closed.
- Added deterministic regressions for wrong-start recovery, recording-like natural sway, preserved large-lean rejection, and the complete wrong-start → midline calibration → outward score flow.
- Release identifiers advanced to `v60-20260826-level2-midline-sway-fix`.
- Focused Level 2/tracking/layout/camera tests passed 63/63; the complete Node suite, embedded JavaScript checks, controller syntax and `git diff --check` passed.

## 2026-08-26 — v61 Level 6 functional-task redesign (chopstick dim sum / cloth-peg laundry)

- Level 6 (internal id `67`) is redesigned around the approved FTHUE-HK design: setup now offers exactly two therapist-supervised functional tasks — `筷子點心` / Chopstick Dim Sum and `衣夾晾衫` / Cloth-Peg Laundry — replacing the former bare three-finger pinch mode and the unrelated flowers/cards/mahjong/cooking themes. Cooking remains unavailable at every level, unchanged from v59.
- Both tasks are controlled solely by the existing selected-anatomical-arm shoulder-flexion controller: fixed participant-specific 0° start, discrete OT-goniometer-measured target choices of 60–70–80–90–100–110–120°, target/hold/return phases, and fail-closed behaviour on stale, duplicate, or lost pose — with no opposite-arm fallback. Reaching target once scores and requires an explicit return to 0° before the next repetition can score again.
- The website does not identify real chopsticks or pegs, does not measure pinch or grasp force, and does not detect actual grasp/release for normal-flow Level 6; Pose shoulder/elbow/wrist angle is the sole admission and scoring signal (`isGrossTabletop()`/`readGrossPoseHand()` always report `isGrasping:false`). On reaching target, task-specific visuals play: virtual chopsticks pick up dim sum (har gao, siu mai, beef ball) into a rice bowl, or a virtual peg clips a garment/sock/towel onto a Hong Kong drying line.
- The prior bare/peg/chopsticks pinch- and grasp-detection code (aperture thresholds, hysteresis, `readHandGesture`) is preserved unchanged and still exercised by its own tests, but is reachable only from the separate pilot-study research track — never from the normal patient-facing Level 6 setup screen.
- Updated safety checklist (5 items, goniometer/no-tool-detection wording), safety-gate title and concise note, calibration brief (`CALIB_LEVEL_BRIEF['67']`), Level 6 level-select card copy, and the full Traditional Chinese/English localization pairs for both tasks, both themes, and the new setup/rules/prompt strings.
- Added `window.__qa.selectLevel6Task(taskId)` and `window.__qa.availableActivityThemes(level)` QA hooks (both stripped from the public build like all other `window.__qa` methods) to support deterministic setup/theme-sync testing.
- Rewrote `tests/level67-interactions.test.mjs` for the two-task model (theme/task sync, shoulder-target validation, task-specific rendering, hand/tool-detection-cannot-gate, iPad portrait/landscape/compact-viewport layout) and updated the affected assertions in `tests/ui-layout.test.mjs`, `tests/shoulder-flexion-levels.test.mjs`, `tests/assisted-stick-mode.test.mjs`, and `tests/tracking-regression.test.mjs` to match the new copy and the added third `state.level==='67'` branch in the shoulder-target-options renderer.
- Extended `sandbox/level4-6-technical-validation/run-level4-6-technical-validation.mjs`: the Level 6 launch-matrix now expects `gameType:'dwell'` for both `chopstick_dimsum` and `peg_laundry` (was `'pinch'`), the safety-copy check matches the new goniometer-target wording, and the report's scope/limitation text now accurately describes Pose-only shoulder-flexion control instead of thumb-index aperture detection.
- Release identifiers advanced to `v62-20260827-level6-games-restored` (`manifest.webmanifest`, `service-worker.js`, and the in-page service-worker registration marker in `index.html`).
- Validation passed: full Node suite 239 passed / 0 failed / 3 pre-existing unrelated skips; source technical validation 138/138 (21/21 for Level 6); embedded JavaScript syntax checks (`tools/checkjs.sh`) and `git diff --check` passed; `dist/public` rebuilt cleanly with all `window.__qa`/research-mode hooks stripped and the v61 marker present in all three build files.
- Levels 2–5 and the pilot-study research track are unchanged by this session; `/home/user/workspace/ych_rehab_games_gh_pages_publish` was not touched, and no commit, push, publish, or deploy was performed.

## 2026-08-27 v62 Level 6 games restored
- Corrected the v61 Level 6 catalog without reintroducing legacy duplicates. The final six choices are: 插花 / Flower Arranging; 筷子點心 / Chopstick Dim Sum; 衣夾晾衫 / Cloth-Peg Laundry; 啤牌 / Playing Cards; 麻雀 / Mahjong; 煮蛋炒飯 / Cook Egg Fried Rice. Legacy `dimsum` and `laundry` Level 6 entries remain removed.
- Restored the four non-tool v60 activities as shoulder-flexion dwell tasks. Kept the two v61 replacements as additional choices and synchronized activity cards, task IDs, themes, setup controls, titles, instructions, rendering and launch behavior.
- Chopstick Dim Sum now requires the selected affected hand: index + middle slightly extended opens/releases, slightly flexed closes/picks up, and selected-arm shoulder flexion transports. Cloth-Peg Laundry reuses the selected affected-hand tripod aperture/open-release interaction, with shoulder flexion for transport. Neither normal-flow tool task uses pose-only dwell pickup/release.
- Both tool tasks accept one fresh decoded generation only, preserve anatomical selected-side identity, reject the opposite/therapist hand, fail closed on missing required landmarks, and cannot arm from a static closed grasp. Deterministic tests cover open→close pickup, shoulder transport, open release, stale-frame idempotence, wrong-hand rejection, partial landmarks and static-grasp rejection for both tasks.
- Removed per-game/activity difficulty metadata under every activity title across Levels 2–6 in both Traditional Chinese and English while preserving the main FTHUE level labels. Standardized the restored English Level 6 titles.
- Aligned app, manifest and service-worker markers to `v62-20260827-level6-games-restored`; rebuilt `dist/public` with **134 files (83M)**. The public build excludes authoring, research and QA hooks as required.
- Validation: Level 6 focused suite **23/23**; tracking regression **29/29**; final full Node suite **250 total / 247 passed / 0 failed / 3 intentional skips**; technical validator **148/148** (Level 6 **31/31**); all `tools/checkjs.sh` blocks and module syntax checks passed; `git diff --check` passed.
- Playwright iPad QA passed **22/22** at **820×1180 portrait** and **1180×820 landscape**. Normal clicks verified the exact six-card catalog, all six setup-title synchronizations, bilingual switching, no activity difficulty labels across every level/language, essential tool instructions, no horizontal overflow and no console/page errors. Screenshots, inventory, runner and JSON results are in `/home/user/workspace/ych_rehab_qa_artifacts/v62-level6-games-restored/` and were visually inspected.
- Limitation: deterministic/browser testing cannot replace bedside verification of real affected-hand landmark quality, tool occlusion, lighting, physical chopstick/peg handling, shoulder movement tolerance or iPad camera performance. No commit, push, publish or deployment was performed.

## 2026-08-27 v63 Level 6 angle selector removed
- Removed the complete shared shoulder-target card from normal FTHUE Level 6 setup only. Level 3 still renders 30°/40°/50°/60° and Level 4 still renders 60°–180° in 10° steps, including their existing therapist details.
- Level 6 now always initializes the existing conservative internal shoulder-transport endpoint at 60° and ignores target-angle injection; no therapist selection is required or exposed. The six-task catalog and interaction engines are unchanged, including selected index/middle open-close for Chopstick Dim Sum and selected-hand tripod open-close for Cloth-Peg Laundry.
- Updated Traditional Chinese/English landing, setup, calibration and safety copy to describe functional shoulder transport without a goniometer or 60–120° choice. App/manifest/cache markers are aligned to `v63-20260827-level6-no-angle-selector`.
- Added regression and technical-validator coverage proving the Level 6 target card is hidden while Levels 3/4 retain their exact selectors, and proving Level 6 keeps the fixed internal endpoint. Focused shoulder/Level 6/layout/language tests passed 72/72; module/inline syntax and `git diff --check` passed.
- Rebuilt `dist/public` with 134 files (83M); source and public markers align and the public bundle contains no Level 6 goniometer note or 60–120° setup wording.
- Final validation complete: full Node suite **251 total / 248 passed / 0 failed / 3 intentional skips**; source technical validator **151/151** (Level 2 **37**, Level 3 **21**, Level 4 **21**, Level 5 **40**, Level 6 **32**); all module and inline JavaScript syntax checks plus `git diff --check` passed. The production bundle intentionally strips `window.__qa`, so the interactive technical validator is source-only; separate `dist/public` marker, selector-guard, forbidden-copy, asset-exclusion and JavaScript syntax audits passed.
- Playwright iPad QA passed at **820×1180 portrait** and **1180×820 landscape** using normal clicks. Level 3 retained exactly **30°/40°/50°/60°**, Level 4 retained exactly **60°–180° in 10° steps**, and Level 6 showed no shoulder-target card in Traditional Chinese or English. All six Level 6 task buttons synchronized their titles/previews, no horizontal overflow or console/page errors occurred, and all eight screenshots were visually inspected with no clipping, overlap or selector leakage found. Evidence is in `/home/user/workspace/ych_rehab_qa_artifacts/v63-level6-no-angle-selector/`.
- Limitation: automated and simulated-landmark QA does not replace bedside testing with the affected hand, real chopsticks/cloth pegs, tool occlusion, ward lighting, shoulder tolerance, or the target iPad/Safari camera. No commit, push, publish or deployment was performed.

## 2026-08-27 v64 Level 6 duplicate task picker removed
- Removed the duplicated Level 6 task picker from setup; the six-task catalog is selected once from the game-select screen only. Full results in `v64-level6-no-duplicate-task-picker-results-20260827.md`.

## 2026-08-28 v65 Level 6 tripod pinch across all games
- Unified all six Level 6 activities on the selected-affected-hand tripod pinch (thumb–index–middle) interaction with per-patient calibration; shoulder flexion still transports. Full results in `v65-level6-tripod-pinch-all-games-results-20260828.md`.

## 2026-08-28 v66 Level 6 calibration fresh-frame fix
- Fixed the bedside failure where Level 6 calibration never detected the hand: the calibration loop consumed only fresh decoded frames and the stale-frame admission path starved it. Calibration now admits the same fresh-generation frames as gameplay while keeping all fail-closed identity/staleness gates. Suite 273 total / 270 passed / 3 skips; validator 165/165; published as `v66-20260828-level6-calibration-fresh-frame` and verified live.

## 2026-08-28 v67 bedside usability fixes (four ward recordings)
- Addressed four distinct failures observed in five bedside screen recordings from 26–28 Aug 2026.
- **Level 2 permanent torso pause**: torso gates widened (maxTorsoTranslation .14→.20, maxTorsoLean .24→.32); slow postural drift is absorbed by an EMA baseline adaptation (alpha .06) applied only while the hand rests near midline below the return threshold; a sustained torso reject (≥75 consecutive frames) with the wrist at midline now clears the baseline and re-runs the 5-frame midline capture (reason `hold-at-midline`, prompt 「患手保持中線／重新對位」) instead of pausing forever. Genuine large single-frame trunk lean still fails closed.
- **Level 3/4 unreachable return window**: each phase now also accepts an adaptive floor path — the estimated angle must be at or below 45% of the selected excursion (relativeReturnCap 0.45) AND within 6° of the rolling per-phase minimum (returnFloorToleranceDeg 6). Oblique bedside cameras that never read below ~30–44° can now complete repetitions; hovering above the relative cap never counts. The near-zero absolute window and target attainment are unchanged; this remains a game gate, not a goniometric claim.
- **Level 6 calibration never completing**: per-stage progress survives momentary hand-landmark dropouts up to `CALIB_DROPOUT_GRACE_MS` 1500ms (previously any dropout reset everything); the light-close stage accumulates evidence (`closedHoldMs` with per-tick delta capped at 120ms, done at ≥450ms cumulative or 10 closed samples) and resets only on a clear reopen; checklist items now flip ○→✓ via `renderCalibCheck` in addition to turning green.
- **Level 6 release nearly impossible**: personal pinch thresholds recalibrated to enter = closedMean+gap×0.56, exit = +0.70, open = min(openMean−gap×0.02, closedMean+gap×0.80); `computePinchState` adds an asymmetric reopen path (far digit fully open AND near digit past mid-reopen) and an OR-path separation check, so a hemiplegic hand that reopens unevenly can release without near-full symmetric extension. Hysteresis ordering closedMean<enter<exit<open, both-digit requirements, MAX_HOLD_MS 5000 and RELEASE_DIFFICULTY_LIMIT 3 safety nets are preserved. Level 5 grasp thresholds untouched.
- Markers aligned to `v67-20260828-bedside-usability-fixes`; new `tests/v67-bedside-usability.test.mjs` (10 regression tests over all four fixes); pinned assertions updated in tracking-regression and level2 tests.
- Validation: full Node suite **283 total / 280 passed / 0 failed / 3 intentional skips**; source technical validator **165/165**; `tools/checkjs.sh`, module `node --check` and `git diff --check` passed; `dist/public` rebuilt (134 files, 83M) with aligned v67 markers and all QA hooks stripped; Playwright iPad QA at 820×1180 portrait and 1180×820 landscape visually inspected (home, Level 2 flow, Level 6 catalog and calibration checklist ○ items) with no clipping, overflow or console errors — evidence in `/home/user/workspace/ych_rehab_qa_artifacts/v67-bedside-usability/`.
- Limitation: simulated-landmark and fake-camera QA cannot replace bedside verification of real affected-hand reopen asymmetry, dropout patterns, ward lighting or iPad camera performance.

## 2026-08-30 v68 Level 5 calibration open-baseline quality gate (ships with v69)
- Fixed the bedside failure where Level 5 grasp/release detection was unusable: the calibration open stage was a blind 750ms timer, so a patient resting in a fist poisoned `openMean` and produced inverted/collapsed thresholds.
- Open-stage samples now require finite aperture AND `calibLooksOpen` (both digits clearly extended); progress accrues as cumulative `openHoldMs` ≥750ms with per-tick delta capped at 120ms, so momentary drops no longer reset progress but a closed hand never accrues.
- Close stage re-baselines automatically: if sustained apertures ≥600ms are clearly more open than the captured open baseline, the open baseline is discarded and recollected (baseline pollution recovery).
- `tests/v68-calib-open-baseline.test.mjs` adds 9 regression tests. No release performed for v68 alone; shipped together with v69.

## 2026-08-30 v69 dim sum order mode (Level 6 chopsticks revamp)
- Rebuilt the Level 67 chopstick dim sum game as a task-oriented ordering activity per bedside feedback video: no chopsticks are drawn on screen (the patient holds real chopsticks), dim sum use real photos (`img/beefball_real.png` 牛肉球, plus existing 蝦餃/燒賣 art), and the two identical steamers are replaced by one large central empty plate (`img/rooster_plate.png`, 雞公碟 real photo).
- Order flow: `newDimsumOrder()` announces and displays 「落單：我想食X個…，Y個…。」 (2 distinct dim sum types, 2–4 each, spoken in Cantonese); each correctly placed dim sum appears ON the plate (up to 10 slots) with a live progress line (e.g. 牛肉球 1/2　蝦餃 1/3); completing the order triggers a WebAudio applause + spoken praise + green celebration banner, then a new different order begins after 2.6s, looping until the session timer ends. Wrong/excess items score −3 by design (cognitive counting demand). Research/pilot modes are fully unaffected (`isDimsumOrderGame()` requires non-research).
- Spawn/layout hardening from visual QA: the canvas-drawn order banner positions itself below any DOM HUD islands sharing its horizontal span and registers itself as a spawn-exclusion island; `ensureFoodsClearOfInstructions()` now re-runs whenever the banner rect first appears or resizes (initial spawn happens before first render). Landscape-specific fixes: central plate narrowed to 30% width, dim sum radius capped by canvas height, order-mode spawn slots moved to sides + centre-top, and the banner shrinks its fonts to fit a 38% width cap so side items never hide behind it.
- `tests/v69-dimsum-order.test.mjs` (15 tests) covers menu integrity, order generation distinctness, placement/acceptance/completion, celebration timing, reset, and no-chopsticks-drawing invariants; `tests/level67-interactions.test.mjs` extended for the single-plate flow via the `dimsumOrder` QA layout field.
- Validation: full Node suite **307 total / 304 passed / 0 failed / 3 intentional skips**; source technical validator **165/165**; `tools/checkjs.sh` + module `node --check` + `git diff --check` passed; `dist/public` rebuilt (136 files, 84M) with aligned `v69-20260830-dimsum-order` markers, 0 QA-hook hits, and both new photos present + included in `offline-assets.js`; Playwright iPad QA at 820×1180 portrait and 1180×820 landscape — start, mid-order placement and celebration screenshots all visually inspected (evidence `/home/user/workspace/ych_rehab_qa_artifacts/v69g_*` and `v69c_*`).
- Limitation: simulated-landmark QA cannot replace bedside verification of real chopstick handling, applause audibility in ward noise, order comprehension by aphasic patients, or iPad camera performance.

## 2026-08-30 v70 tool-in-hand pinch detection (real chopsticks / clothes peg)
- Fixed the bedside failure (three 30 Aug recordings) where Level 6 real-tool tasks were unusable with an actual tool in hand: the bare-hand open gate (aperture ratio ≥0.72) is unreachable while gripping chopsticks, and the middle finger rides the lower chopstick so it moves far less than the index — symmetric thresholds never confirmed release.
- New `computeToolPinchState` path (chopsticks + clothes-peg tasks only): per-digit ratios against each digit's own calibrated range, weighted near 0.68 / far 0.32; grasp enters at ratio ≤ enter; release requires BOTH nearRatio ≥ nearExit AND farRatio ≥ farExit — a single drifting landmark can never release (verified in the live pipeline: index-only and middle-only drift both kept the item held).
- Tool calibration: the patient opens/closes the actual tool several times; per-digit open/near-closed samples (p08/p92, min range 0.030, ≥12 samples) derive personal enter/exit/open thresholds (enter = closed + gap×0.56, exits ×0.62, opens ×0.74, score-open ×0.80). Calibration copy, HUD prompts and task cards switch to tool wording (筷子：揸開／合埋；衣夾：鬆開／揸實); v68 open-baseline quality gate and rebaseline/dropout clearing preserved.
- Safety unchanged: affected-hand-only identity gates, fail-closed staleness/generation checks, MAX_HOLD_MS 5000 (confirmed firing in QA when a hold exceeded 5s), release dwell 650ms, no opposite-arm fallback. No tool identification is performed — the camera only analyses visible hand motion.
- `tests/v70-tool-pinch.test.mjs` (16 tests) covers threshold derivation, per-digit asymmetry, single-digit drift safety, calibration gating and wording; `tests/level67-interactions.test.mjs` re-verified 44/44.
- Validation: full Node suite **323 total / 320 passed / 0 failed / 3 intentional skips**; source technical validator **165/165**; `tools/checkjs.sh` + module `node --check` + `git diff --check` passed; `dist/public` rebuilt with aligned `v70-20260830-tool-pinch` markers ×3 and 0 QA-hook hits; Playwright iPad QA 820×1180 + 1180×820: calibration copy screens, full dim sum order completion end-to-end in both orientations (order done, celebration banner, plate accumulation), in-game prompt wording (揸開筷子→合埋筷子拿起→保持夾住→揸開筷子放下), dist boot — all screenshots visually inspected (evidence `/home/user/workspace/ych_rehab_qa_artifacts/v70_*`).
- Limitation: simulated-landmark QA cannot replace bedside verification with real chopsticks/pegs, real hemiplegic grip asymmetry, ward lighting or iPad camera performance.

## 2026-08-30 v71 laundry order mode (Level 6 clothes-peg revamp)
- Rebuilt the Level 67 peg laundry game per bedside feedback (7 clothes photos + drying-rack photo supplied 30 Aug): the two 曬衫竹笆 boxes are gone, replaced by ONE large white drying rack (real photo `img/laundry_rack.png`) at the bottom centre; items are real clothes photos (恤衫×2 designs、孖煙通、牛仔褲、半截裙、底衫、襪) with no virtual peg drawn — the patient operates a real clothes peg.
- Order flow mirrors v69: `newLaundryOrder()` announces e.g. 「請將3件恤衫放上晾衫架。」 (first order 1 type ×3; later orders 2–3 distinct types, 1–3 pieces each, ≤10 rack slots, Cantonese measure words 件/條/對); hung clothes accumulate visually ON the rack rail; completing an order triggers applause + 「好叻呀！晾好晒喇！」 + green banner, then a new order after 2.6s until the timer ends. Research/pilot untouched (`isLaundryOrderGame()` requires non-research).
- Spawn hardening (validator catch): the landscape default spawn slots (y 0.54) sat inside the big rack's protected zone, so all slots were rejected and spawns fell into the reduced-spacing fallback, causing intermittent item overlap — laundry order mode now uses dedicated landscape slots (y 0.36, x 0.24/0.50/0.76). The Level 4–6 validator runner also learned the order-driven target mapping (`layout.laundryOrder` → rack), matching its v69 dimsum handling.
- `tests/v71-laundry-order.test.mjs` (16 tests): assets, defs/measure words, single-rack contract, both drop paths, deadlock guard, lifecycle, gating, order generation bounds, placement/completion/reset behaviour.

## 2026-08-30 v72 fridge grocery put-away game (new Level 5 theme 雪櫃收納)
- New Level 5 grasp-and-release theme per 30 Aug request (13 photos supplied): after grocery shopping, the patient moves 12 foods (叉燒飯、排骨、豆腐、蝦、肉丸、菠菜、菜心、黃芽白、南瓜、牛奶、魚、荷蘭豆 — real photos, background-removed) one at a time from a grocery bag at the bottom of the screen into a large open-fridge photo (`img/fridge_open.png`) at the top.
- Free placement WITH planning demand: food may be released anywhere inside the fridge interior, but landing on an already-placed food "crashes" — rejected with a red dashed ring, an orange banner + spoken hint naming the blocking food (「嗰個位放咗牛奶喇，試下第二度啦。」). Crashes/out-of-bounds deduct NO score and never feed `wrongStreak` (spatial planning is part of the task; avoids recovery-pause loops); the food simply returns for another attempt. Successful placement uses the standard +10 path and the food appears in the fridge where it was released (placed radius sized so all 12 fit with planning).
- Round flow: shuffled 12-food queue, spoken intro 「買完餸返嚟喇！…」, canvas banner shows progress (已放入 X／12 樣　而家請放：…) and the paper grocery bag shows 「仲有 N 樣」; completing all 12 triggers applause + 「好叻呀！全部餸菜都放入雪櫃喇！」 then a new shuffled round after 2.6s. Gated to public Level 5 only (`isFridgeGame()` requires level '5' + non-research); PILOT_TRAINING_SCENARIOS untouched.
- Wiring: theme `fridge` in THEME_ORDER (Level 5 catalog only), single top fridge target (style `fridge`), bag-spot spawn in `makeFoodAt`, single-current-food defs via `getActivityDefs`, `dimSumTargetCount` 1/0, deadlock guard in `ensureFoodCount`, both drop paths route through `fridgeTryPlace`, banner registered as spawn-exclusion island, reset/start hooks, QA layout field `fridgeGame`.
- `tests/v72-fridge.test.mjs` (18 tests): assets, theme gating, 12 defs, top/bottom layout, drop-path routing, no-penalty crash branches, deadlock guard, pilot isolation, behavioural module tests (shuffle, place/advance, wrong-type/distractor rejection, bounds crash, collision crash naming the blocker, full-round celebration + auto next round, reset, 12-fit geometry).
- iPad QA-driven fixes: `ensureFoodsClearOfInstructions` now skips held/removed foods (held-item relocation was cloning an orphan duplicate in the bag) and bails on missing defs (post-round crash during celebration); `fridgeTryPlace` rejects releases overlapping the instruction banner with a no-penalty crash-style hint 「呢個位俾指示牌遮住，放低啲第二度啦。」; crash distance factor 0.92→0.85 and landscape-aware `fridgePlacedRadius` (rh×0.105／rw×0.058 vs portrait 0.135／0.075) so all 12 foods fit in landscape where the banner blocks much of the interior; QA-only `banner`/`interior` geometry added to the `level67Layout().fridgeGame` payload.
- Landscape banner overlap fix for ALL order banners (dimsum v69, laundry v71, fridge v72): banners started at y=10 and the narrow centred dimsum/laundry banners were hidden behind the top DOM button row (返回／暫停…). All three now floor at y=76 in landscape (`isPortrait() ? 10 : 76`); portrait unchanged. Verified by screenshots in all three themes.
- Test upkeep: build marker re-pinned to `v72-20260830-laundry-fridge` in adaptive-progression／language-switch／shoulder-flexion-levels／tracking-regression tests; v72 fridge test harness now injects `gameCanvas` (used by landscape-aware radius).
- iPad Playwright QA (820×1180 + 1180×820): fridge full rounds 12/12 both orientations (16/13 planned spots, crash + banner-blocked rejection exercised, score 120, auto next round via real 2.6s timer); laundry order completed 3/3 both orientations (0 pick fails, praise banner + rack accumulation verified); dimsum landscape banner reposition verified; 0 page errors everywhere. Dist boot check: marker v72, `window.__qa` undefined, 0 console errors.
- Validation (v71+v72 together): full Node suite **357 total / 354 passed / 0 failed / 3 intentional skips**; source technical validator **166/166** (fridge launch added); `tools/checkjs.sh` + `git diff --check` passed. Dist rebuild, iPad QA and security review recorded below before release.

## 2026-08-30 v73 bowling alley scene (Levels 3/4 shoulder flexion)
- New shoulder-flexion visual scene 「荃灣保齡球場」 for Levels 3 AND 4, offered first in the theme list, per 30 Aug request (retro alley mockup IMG_1542 + bowling animation video supplied). Assets: `img/bowling_alley_bg.png` (alley cleaned of pins/ball, 荃灣保齡球場 sign kept), `img/bowling_pin.png`, `img/bowling_ball.png` (all AI-edited from the user's mockup, pngquant-optimised), `audio/haobo_cheer.mp3` (0.97 s, 4 mixed male+female voices shouting 「好波」, Gemini TTS, bundled offline).
- Mechanic: the lane scene replaces the generic guide/target panel (`drawShoulderFlexionGuide` branches to `drawBowlingAlleyScene`; `setupTargets` returns no generic target). The bowling ball (item layer) shrinks with lift progress; when the patient reaches the OT-selected target angle (existing `targetReady` award point — judgement unchanged), `startBowlingStrike()` rolls a ball up the lane (620 ms), then ALL 10 pins fall completely with per-pin randomised rotation/offsets (680 ms) and stay lying until the repetition completes (arm returns → `resetBowlingStrike()` re-racks). Impact plays synthesized pin-crash (WebAudio noise bursts) + existing applause + the bundled multi-voice 好波 cheer (decoded once via `getAudioCtx()`, same-origin fetch, fail-safe).
- SAFETY: pure visual/audio reward layer reading only `shoulderFlexionState.progress`/`targetReady` — adds no hand-contact, pickup-dwell, grip or release signal to the L3/L4 branch (contract test enforces banned identifiers in the scene block).
- Wiring: theme `bowlinglane` (legacy Level-4 tabletop id `bowling` untouched), THEME_ORDER + tracking-regression assertion updated, gated `level==='3'||'4'`, `LEVEL3_THEME_VARIANTS.bowlinglane` single variant, EN localization entries added, `build-dist.sh` now copies `audio/` (service worker inventories it automatically).
- QA-driven fixes: item label suppressed during roll/fall (floating 保齡球 text mid-lane); top 目標 X° caption skipped when the panel top is within 34 px of the canvas edge (landscape clipping) — side panel already shows the target.
- `tests/v73-bowling.test.mjs` (8 tests): assets + dist audio copy, theme registration/order, functional level gating, variant/scene/no-generic-target contracts, safety banned-identifier scan, strike trigger + repetition re-rack anchors, functional strike state machine (roll→impact sounds-once→down→reset, 10 pin seeds, re-trigger no-op), lane geometry on-canvas in both iPad orientations.
- Validation: full Node suite **365 total / 362 passed / 0 failed / 3 intentional skips**; technical validator **168/168** (×3 runs); `tools/checkjs.sh` + `git diff --check` passed; dist rebuilt with aligned `v73-20260830-bowling` markers ×3 and 0 QA-hook hits; audio shipped in dist + offline-assets. iPad Playwright QA (820×1180 L3 target 40° + 1180×820 L4 target 60°): calibration→lift→targetReady→ball rolls→all pins down→green tick→arm lowered→rep counted (score 10, streak 1/15)→pins re-racked, screenshots visually inspected (`ych_rehab_qa_artifacts/v73/`); 0 page errors; dist boot check passed.
- Limitation: 好波 cheer generated with Gemini TTS — Cantonese pronunciation needs bedside verification on iPad speakers; simulated-landmark QA cannot replace real ward camera/lighting verification.

## v74-20260831-teahouse（2026-08-31）
- 點心主題（Level 3/4）新增「模擬茶樓」顯示模式（預設），活動選單點心卡下面有選擇框：「模擬茶樓」｜「看到自己」（原有鏡頭版本，完全保留）。
- 模擬茶樓：全畫面茶樓背景（唔顯示病人自己嘅鏡頭影像），點心隨抬肩由下方細碟升起；達標後飛入竹蒸籠，冒蒸氣＋「醒目！繼續！」橫額＋廣東話讚賞語音（好叻呀！點心蒸好喇！）。
- 安全不變量：場景屬純視覺／音效獎勵層，只讀 shoulderFlexionState，唔加任何手部接觸／揸握／放開訊號；research track（!research.active）唔受影響；L5 雪櫃、L67 筷子點心完全不變。
- 新資產：img/teahouse_bg.png、img/steamer_empty.png（AI 生成後壓縮）。
- 測試：tests/v74-teahouse.test.mjs 12 項新測試；全套 374 pass / 0 fail / 3 skip；validator 168/168；iPad QA 820×1180＋1180×820 截圖已目視檢查（ych_rehab_qa_artifacts/v74/）。

## v75-20260831-design（2026-08-31）
- 依照用戶 30–31 Aug 設計圖（IMG_1549 箭咀、IMG_1550 茶樓、IMG_1554 保齡球、IMG_1555 雪櫃、插花設計圖）全面重整場景；所有新視覺資產一律由用戶設計圖裁剪（flower_01–08、leaf_01–08、flower_vase、th_plate 852×413、th_tray 977×447、bball_court、bball_ball；例外：fridge_wide.png 1597×935 為 AI 闊雪櫃）。
- L3/4 保齡球場放大：pwFit 修正 landscape 溢出，球道貼滿場景框，球樽/球更大更清楚。
- L3/4 新主題「籃球」（荃灣屋邨球場背景，規則同保齡球邏輯完全一樣）：籃球隨抬肩縮細升向籃框，達標後 startBasketballShot() 入樽動畫＋歡呼；純視覺獎勵層，只讀 shoulderFlexionState，contract test 掃描禁止任何手部接觸／揸握／放開識別字（v73/v74/v75 場景區塊同一標準）。
- L3/4 模擬茶樓依設計圖重排：中間大碟（th_plate）＋碟上蒸籠，下方托盤（th_tray，貼畫面底）載細碟點心，右側大型綠色向上箭咀（drawTeahouseUpArrow）提示抬肩方向；幾何測試改為 v75 設計（laneX=cw*0.5、碟上蒸籠、托盤貼底、正向移行距離）。
- L5 插花按設計重做：16 款花葉材（用戶相片裁剪）、新花瓶、底部調色盤一行揀花，功能鍵（花⇄葉／旋轉／放大縮小／復原／清除／完成作品）保留；鏡頭畫面保留喺場景後面，病人見到自己隻手先可以安全對準抓握。
- L5 雪櫃改用闊身雪櫃相，landscape 橫向佔滿全屏（tw=min(cw*0.97,1160)、maxH ch*0.64），食物加大（fridgeBoost landscape 1.35／portrait 1.25）。食物喺 landscape 會視覺上疊喺雪櫃相底部裝飾邊之前（刻意「企喺雪櫃前面」層次）；validator itemsDoNotCoverTargets 為 fridge 主題改用「生成點中心必須完全喺雪櫃矩形以下」不變量（保留向上搬運距離；其他主題維持圓對矩形零重疊檢查）。
- L6 工具開合自適應偵測（曬衫夾＋筷子夾唔到嘅修復）：TOOL_ADAPT_MIN_SAMPLES=90、MIN_SPAN=0.030、TOO_CLOSE_SCALE=0.55；病人實際開合幅度自動學習個人化 enter/nearExit/farExit/open/scoreOpen 閾值（lo+span×0.42/0.58/0.72/0.85），幅度不足即 fail-closed（thresholds=null 回退預設）；雙指同時重開先算放開（單指漂移永不觸發釋放）；HUD 實時顯示開合%＋「手太貼近鏡頭」提示；resetToolPinchAdapt 喺 session reset＋每 rep 兩處清空。
- HUD 修正：iPad portrait 頂部按鈕换行至第二行（~y90–145），.adv-panel top 72→152px，指示卡唔再被 休息/停止 按鈕遮住（插花／麻雀直向截圖驗證）。
- 測試：tests/v75-adaptive-tool.test.mjs 9 項新測試（源碼合約＋行為：靜止唔學習、真開合有序學習、單指漂移安全、reset 清空）；v70/v72/v73/v74/tracking-regression 測試全部更新對應 v75 幾何／主題清單；全套 386 total / 383 pass / 0 fail / 3 intentional skips；validator 168/168；checkjs + git diff --check 乾淨。
- dist 重建：185 檔案，v75-20260831-design 標記 ×3 對齊，QA hooks 0 命中；iPad Playwright QA 820×1180＋1180×820 七個場景截圖全部目視檢查（ych_rehab_qa_artifacts/v75/）。
- 限制：模擬 landmark QA 不能取代病房實機（真衣夾／筷子、偏癱手形、病房光線、iPad 鏡頭）驗證；茶樓碟/托盤相內有畫上點心屬設計圖原有內容。

## v77 local responsiveness pass（2026-09-01；未部署）
- 同一個新鮮 decoded-frame generation 只做一次 affected-hand inference／interpretation；stale、nonfinite、倒退 generation、換 video/session 一律 fail-closed，init／camera reset 會清 cache。Affected-hand-only、finite landmarks、無 opposite-hand fallback 保持不變。
- Public loop 約 30 fps、privacy recording canvas 20 fps，duplicate RAF／decoded frame 不重做昂貴工作；research loop 保持原有逐 RAF 行為。Public tracking 改 3-frame median + EMA 0.20／0.32／0.45；research 保持 5-frame 及舊 alpha。
- Action prompt 用 mode／language／content render key 避免相同 DOM writes，patient／research 顯示內容保持原樣。
- Public shoulder hold 可容許連續 2 個新鮮 below-target frame，第 3 個才 reset；grace 期間 hold clock 暫停，stale／invalid 即時 reset。Public target feedback 150 ms；research/default 不變。
- Public grasp 及 advanced timing 對齊 100／120／220 ms；research 分別保持 220／360／650 及 420／480／1000 ms。60 ms gesture confirmation、先真 open 才可 prep、最多 100 ms fresh-only release continuity、Level 6 雙指同時重開及 tool gate 全部保留。
- Level 5 cards／Mahjong viewport layout 防止選項重疊／出界；steamer／laundry overlap 加 safeguard；cards 指示更新為上方收牌區。雪櫃 layout 完全未改。
- 驗證：focused responsiveness + shoulder 35/35；tracking + accessible preview 46/46；Playwright UI/layout 20/20（含 390×844、1180×820 Level 5 bounds／non-overlap）；全 Node suite 423 total／420 pass／0 fail／3 intentional skips；syntax checks passed。詳情見 `v77_responsiveness_local_report_20260901.md`。

## v78 Level 6 pinch games + patient voice（2026-09-01；只限本機，未部署）
- Public Level 6 關手／夾住游標及動作提示已按患側使用用戶上載的右手、左手圖片；白底以透明 PNG 處理，原 JPEG 未改。Level 5 及 research 顯示分支維持原樣。
- Standard 與 advanced 搬運顯示把物件移到拇指／食指接觸點，並以 0.74–0.96 透明度保留物件可見；碰撞、計分及真實控制座標仍使用原 cursor／held-item 座標。
- Level 6 插花改用 Level 5 public advanced 插花版面與相同 vase/palette 幾何，但 `gameType` 仍是 Level 6 affected-hand tripod pinch。
- Public Level 6 筷子加入 wrist-relative index/middle extension cue，讓拇指／筷子重疊時仍可觀察兩指屈伸；固定及自適應進入／重開均要求兩指同意，靜止或只一指漂移不會產生自適應門檻或釋放。Research 分支不使用此 cue。
- Level 5 點心 source 初始 Y 限制於畫面下半（portrait ≥0.62、landscape ≥0.64），蒸籠保持上半；真初始 preview 無 held item。
- 新增 audio-only public voice observer：接觸未拿起物件時 Level 5「揸拳頭」、Level 6「夾住」；在真正下到上版面持續持物但 1.6 秒後仍無有效上移時「舉高手」一次；到達目標但仍夾住時 Level 5／一般 L6「打開隻手」、筷子「打開筷子」、衣夾曬衫「放手」。每 cycle 去重、2.8 秒 cooldown、drop/round reset；cards/mahjong 或目標不在上方不會講「舉高手」；paused/research 不會記錄或播放。沒有新增畫面文字。
- 安全：affected-hand-only、fresh/stale generation、finite landmarks、handedness confidence、無 opposite-hand fallback、open-before-close、movement/adaptive gate、60 ms stabilizer、release dwell 及 Level 6 true dual-digit reopen 均保留；voice 只觀察已判定 contact/phase，不改 scoring/tracking。
- 驗證：`tools/checkjs.sh` 11 blocks 全過；v78 新要求 11/11；focused Level 5/6 tracking/tool/layout/voice 161/161；全 Node suite 435 total／432 pass／0 fail／3 intentional skips；`git diff --check` 通過。實際 Level 6 筷子流程攔截到「夾住」及「打開筷子」，物件仍 held、score 0，確認語音沒有代替放手或計分。
- 預覽：`preview_level5_dimsum_initial_390x844.png`、`preview_level6_flowers_right_pinch_820x1180.png`、`preview_level6_chopsticks_left_pinch_1180x820.png`，均以 source `index.html` 的 fresh browser context、本機 HTTP、service worker blocked 產生並目視檢查；沒有改 `dist/public`、沒有部署／commit／push。
- 限制：synthetic landmark／browser QA 不能取代真 iPad、長者偏癱手、真筷子／衣夾遮擋、病房光線及裝置廣東話 voice 的 bedside 測試。 supplied hand image anchor 及物件接觸點在極端 canvas 邊緣仍可能被裁切。
## 2026-09-02 v91 Level 6 chopstick open-arm repair
- Root cause: public chopsticks allowed the fixed 1.48/1.68 index/middle extension ratios to override the calibrated tripod aperture. A naturally flexed static affected hand could therefore become `closed`, while a genuinely small participant-specific stroke could remain unreachable. Runtime adaptive history was also cleared at `initGame`, and no calibrated flex range existed to survive that reset.
- Replaced absolute flex classification with participant-specific two-finger thresholds. Calibration now records valid affected index and middle open/closed samples separately and stores `state.personalChopstickFlex`; both digits must move in the same direction and thresholds stay inside the measured range without a large artificial floor.
- Gameplay threshold order is now calibration → runtime-adaptive fallback → defaults. `initGame` still clears transient histories but preserves `personalToolPinch` and `personalChopstickFlex`.
- Real-tool `isOpenPrep` now requires a positively separated posture, not merely any valid frame that is not currently closed. Every basic, picker, and carrier cycle remains unarmed until stable open; tracking loss, stale/duplicate generations, missing working fingers, or the wrong anatomical hand disarm the cycle.
- While unarmed, public chopsticks visibly show `先張開筷子｜穩定張開後再合埋夾起`; the otherwise audio-only Level 6 status card remains unchanged. Research-mode branches and the other five Level 6 activities are not rerouted.
- Added `tests/v91-chopstick-open-arm.test.mjs` for static closed entry, open→close pickup, close-without-open rejection, calibrated small-range motion surviving game init, and tracking loss/duplicate/invalid/wrong-hand re-arm.
- Focused result: 84/84 pass across v68 calibration, v70 tool pinch, v75 adaptation, v78 Level 6 interactions, v91 regression, and tracking regression. Inline/service-worker/sanitizer syntax checks and `git diff --check` pass before rebuild.
- Final validation: complete Node suite **473 total / 470 passed / 0 failed / 3 intentional skips**; the four updated patient-safety/UI contracts pass **44/44**; source and rebuilt-public inline JavaScript, service workers, sanitizer and build script syntax all pass; build markers align at `v91-20260902-chopstick-open-arm-calibration`; public research isolation and final `git diff --check` pass.

## 2026-09-02 v92 bottom-right hand-tracking stabilization
- Diagnosed the visible edge jitter as a combination of source-video/canvas aspect-ratio mismatch, short no-hand detector gaps resetting Level 5/6 gesture state, and redundant Safari resize events clearing the canvas. Normal pickup/release hysteresis was not rapidly toggling valid state.
- Added `object-fit:cover`-equivalent camera crop mapping using the decoded video dimensions, bounded the cursor/carried sprite by its radius, bounded the Level 6 visual hand/item offset, and made identical canvas resizes a no-op.
- Extended the existing 750 ms edge grace to Level 6 grasp/pinch play only for a genuine fresh `no-hand-detected` result. Wrong-hand, low-confidence/unknown-hand, missing required landmarks, duplicate frames, and stale frames still fail closed and clear the open arm.
- During an admitted edge miss, gesture/open/release clocks are paused rather than reset or advanced. This preserves a previously proven open-before-close arm without allowing missing frames to earn pickup or release dwell.
- Added `tests/v92-edge-hand-stability.test.mjs`: portrait iPad-like cover mapping, Level 5 right/left edge misses, Level 6 peg right/left and chopstick edge misses, held garment/dim-sum bounds, and two virtual-minute Level 5 and laundry pickup/drop endurance loops.
- Rebuilt `dist/public` with aligned marker `v92-20260902-edge-hand-stability`; sanitized public isolation remains intact.
- Final validation: all 48 test files passed in four bounded groups, **481 total / 478 passed / 0 failed / 3 intentional skips**. Focused v92 tests pass **8/8**; Level 6 plus v91 safety pass **51/51**; public isolation passes **5/5**. Source/public inline scripts, source/public service workers, sanitizer and v92 test syntax pass; `git diff --check` passes.
- `dist/public` was rebuilt locally with **189 files (88M)**. No deployment, commit, GitHub push or other remote change was performed.

## 2026-09-03 v96 Level 5/6 detection robustness (from five therapist screen recordings)
- **Chopsticks "尚未偵測" (confirmed bug, present since v67):** `interpretHandResults()` fell through to the gross-tabletop pose fallback for the normal-flow chopsticks task (`isGrossTabletop() && !isLevel6ToolGestureTask()` is true for level `67` + chopsticks) and referenced `videoEl`, which is not in scope there. The first hand-less camera frame threw `ReferenceError` inside `startCalibLoop().loop`, the `requestAnimationFrame` chain ended, and calibration could never detect the index finger. Reproduced in headless Chromium with the real Hand Landmarker on frames recovered from the recording. Fix: `interpretHandResults(results, inputMirrored, videoEl)` receives the element from `detectWrist`; the pose fallback is now `isGrossTabletop() && !isLevel6()` so every normal Level 6 task fails closed as the comment always intended; `detectWrist` wraps interpretation in try/catch (`interpret-error`); `startCalibLoop` and `gameLoop` keep their RAF chain alive on a per-frame fault (`calib-frame-error`; QA mode still rethrows).
- **Level 5 cursor loss mid-grasp:** MediaPipe handedness label/score dips when the whole hand closes into a fist; the strict `>= 0.55` label gate then returned `affected-hand-not-detected`, which was not grace-eligible, so cursor and grasp state were cleared immediately. Added a short continuity rescue in `selectedAffectedHandIndex` (public Level 5 only): an ambiguous label within 0.16 normalised units of the last accepted wrist inside 600 ms is kept; a confidently labelled opposite hand (`>= 0.80`) is still rejected, a hand elsewhere is rejected, and cold-start ambiguous labels still fail closed. `affected-hand-not-detected` now qualifies for the existing 750 ms hold in public Level 5 only. Level 6 tasks keep the strict fail-closed rule (level67-interactions tests unchanged).
- **Level 6 flowers on landscape iPad:** with the full-width planter, `flowerSnapToVase` could place a released bloom half outside the canvas at the screen corner. Placement is now clamped to keep the bloom visible; the v77 central-reach amplification is unchanged.
- QA hooks: `__qa.interpretHand`, `__qa.graspGraceEligible`, `__qa.resetHandTrack`, `__qa.flowerSnapProbe`. New `tests/v96-level5-6-detection-robustness.test.mjs` (6 tests). Full suite: 51 files, 485 tests / 482 passed / 0 failed / 3 intentional skips.
- Build marker `v96-20260903-level5-6-detection-robustness`; `dist/public` rebuilt (189 files).

## 2026-09-03 v97 Level 5/6 low-latency pass
- Analysed therapist recording `IMG_6290.mov`: 25.765 seconds, 773 frames, stable approximately 30 fps, maximum recorded frame interval 35 ms and no interval above 50 ms. The visible delay therefore came from application inference/render work rather than dropped frames in the recording.
- Removed the duplicate Level 6 inference path: normal Level 6 sessions now initialise and run Hand Landmarker only. Pose Landmarker remains limited to Levels 2–4 gross-tabletop tasks. Chopsticks, flowers and the other Level 6 activities no longer synchronously run Pose plus Hand on every decoded camera frame.
- Preserved the actual public chopsticks mechanic: affected-side index-fingertip dwell (`gameType: dwell`) controls the cursor and pickup/release. Finger flexion/tool-opening measurements remain calibration or prompt support only and are not required to move the cursor or complete a dwell.
- Public Level 5/6 cursor display now uses the newest accepted hand point directly, bypassing the previous 3-frame median plus EMA delay. Research mode and Levels 2–4 retain their previous smoothing.
- Added a public-only large-display backing-store limit (maximum edge 1600 px, maximum 1.44 million pixels). CSS presentation remains full-screen; iPad 1180×820 remains native size; research mode remains uncapped. This reduces full-canvas image/shadow/text repaint cost on 1080p and 4K external displays without changing task geometry.
- Extended the Level 6 QA frame hook to all Level 6 tasks and added `tests/v97-level56-performance.test.mjs` plus `tests/v97-level56-latency-e2e.test.mjs`.
- Validation: full Node suite **490 total / 487 passed / 0 failed / 3 intentional skips** in four bounded groups; `tools/checkjs.sh`, service-worker/shell syntax and `git diff --check` passed. Persistent Playwright QA covered Level 6 flowers at 1920×1080 (1600×900 backing store), Level 6 chopsticks at 1180×820, and Level 5 flowers at 820×1180; latest-frame cursor coordinates matched exactly, pause/resume worked by real click, and there were zero page errors.
- Limitation: browser and synthetic-landmark QA cannot replace bedside testing with a real affected hand, real chopsticks, ward lighting, iPad thermal load or the final external display/cable combination.

## 2026-09-04 v98 Level 5/6 hand admission, render cache, 30 s safety pause (from therapist recording `IMG_6325.mov` and bedside report)
- Bedside report: on a Windows laptop webcam mirrored to a ward TV, Level 5/6 detection was slow, the cursor disappeared for around 20 s while the participant was clearly performing the task, reappeared inconsistently, and the open/closed hand icon flickered. The red full-screen pause overlay appeared after only 5 s.
- Safety pause: `MAX_HOLD_MS` 5000 → 30000 (overlay copy derives from the constant). The pause still fires on a stationary hand; it now no longer interrupts a slow but ongoing reach.
- **Clinical policy change (public Level 5 and Level 6 only; research mode unchanged and still strict):** the affected-hand gate previously rejected every frame whose MediaPipe handedness label was not the affected side at ≥0.55 confidence. With a low table-height webcam the hand is seen edge-on or from the dorsum and the label is wrong or uncertain for long stretches, so the cursor vanished although the hand was visible. v98 keeps the strict confident-label pass first, then: (a) continuity rescue (ambiguous label near the last accepted wrist) extended from 600 ms to 1500 ms and applied to Level 6 as well as Level 5; (b) lone-hand admission — when exactly one hand is in view, an affected/unknown/uncertain label is admitted at once, and a confidently opposite-labelled lone hand is admitted only after being continuously alone and opposite-labelled for 1000 ms (`LONE_HAND_ADMIT_MS`); (c) with two or more hands in view the strict rule still decides, so an assisting hand never displaces a visible affected hand; (d) the 750 ms handedness-dropout grace (v96, Level 5) now also applies to Level 6. Level 6 fresh-frame, finite-landmark, open-before-close, tool-gate and release-dwell rules are unchanged.
- Grasp icon flicker: the public Level 5 grasp stabiliser confirmation window was 30 ms, i.e. a flip was confirmed on the very next frame, so a hand at the open/closed threshold toggled every frame. Raised to 60 ms (two consecutive frames at 30 fps). Level 6 pinch timing unchanged.
- Render cost: megapixel photo assets (dim sum, steamer, big plate, laundry, fridge, flower pot, Level 5 food items) were resampled from full resolution every frame. Added a down-sampled bitmap cache (`scaledBitmapFor`/`drawImageScaled`, 64 px buckets, ≤6 variants per image, sources ≥400 px only); atlas/source-rect draws and Level 4 are untouched. Headless benchmark at 1180×820: Level 5 dim sum source pixels per frame 2.58 MP → 0.45 MP, Level 6 flowers 0.64 → 0.37 MP.
- Hand model delegate: previously fixed GPU on non-Apple devices. `preferredHandDelegate()` honours `?handDelegate=cpu|gpu`, keeps CPU on Apple touch devices, otherwise uses a per-device record in `localStorage` (`fthue.handDelegate.v98`). After a public Level 5/6 game with ≥90 samples, a GPU mean tracking time >70 ms triggers one CPU trial game, then the faster delegate is settled. QA and research sessions never write the record.
- Diagnostics: `?perf=1` shows a small on-screen HUD (tracking ms, render ms, frame ms, fps, long frames, camera/canvas size, hand delegate, hands in view, label/score, admission path and per-path counters). Same data via `__qa.perf()` in the source build only.
- Tests: new `tests/v98-level56-hand-admission.test.mjs` (10 tests). Updated `tests/level67-interactions.test.mjs` (fail-closed cases now include a second hand and let the continuity/grace windows lapse), `tests/v96-level5-6-detection-robustness.test.mjs` (v98 policy), `tests/v77-accessible-grab-preview.test.mjs` (cached draw), `tests/v67-bedside-usability.test.mjs` (30 s) and the seven build-marker tests. `setLevel6ToolFrame` gained `secondHand` for QA.
- Validation: full Node suite **500 total / 497 passed / 0 failed / 3 intentional skips** in four bounded groups, `tools/checkjs.sh`, service-worker syntax and `git diff --check` passed; `dist/public` rebuilt with aligned `v98-20260904-level56-hand-admission-render-cache-hold30s` markers; public-isolation test and clean static-server boot (`window.__qa` undefined); iPad Playwright QA at 820×1180 and 1180×820 with visually inspected screenshots.
- Limitation: the therapist's laptop model, browser and display mode are unknown; synthetic landmarks cannot reproduce its webcam geometry or GPU. The `?perf=1` HUD exists so the next bedside session can report the real tracking/render cost and admission path.

## 2026-09-04 v99 Handedness-check switch, calibration hand lock, calibration privacy blur (therapist requests C and D-1)
- Therapist request: (C) a therapist-controlled ON/OFF for the left/right hand check, and once calibrated the game should stay on the participant's hand and not be captured by other objects, passers-by or people in the background; (D-1) blur the calibration camera view like a video-call background so other patients in the ward are not shown.
- **Handedness check switch (public Level 5 and Level 6 only; research mode unchanged and still strict):** new `state.handednessCheck` (default `true` on every page load), UI block `#handCheckBlock` inside the 患側方向 card (`button-handcheck-on` / `button-handcheck-off`, note text explains that OFF is only for alert participants under direct supervision). The block is hidden for Level 3/4. OFF ignores the MediaPipe left/right label entirely; the affected-side choice is still required because Level 5/6 placement geometry (cards, mahjong, targets) depends on it. `startGame(opts.handednessCheck)` and `__qa.setHandednessCheck()` in the source build only.
- **Calibration hand lock (public Level 5/6, both switch states):** `handLock` stores the last admitted wrist position and an EMA of the wrist→middle-MCP span. (a) Size gate: a hand whose span is <0.55× or >1.90× the locked size is not eligible (a smaller background hand or a passer-by further from the camera is dropped); if every visible hand fails the gate for 3 s the size is forgotten so a participant who moved much closer/further is not locked out. (b) Lock override: while the tracked hand is still within 0.16 of its last position and fresh (≤1500 ms), a confidently labelled hand more than 0.30 away does not take over even if its label score is higher. (c) Re-acquisition: after the track is stale, a hand appearing more than 0.30 from the lock must persist 400 ms before admission; near the lock it is immediate. The lock survives a new round and is cleared on camera start/stop. v98 admission order (strict → continuity → lone hand) is otherwise unchanged. `?perf=1` HUD shows `perf v99`, `check on/off`, `lockSize`, and `size`/`far` rejection paths.
- **Calibration privacy blur:** default ON (`state.privacyBlur`), toggle button `#btnPrivacyBlur` next to 左右反轉. Implemented on the existing `calibOverlay` canvas with no extra model: the `<video>` is hidden (opacity 0) while the class `privacy-blur` is set, the frame is drawn through a two-stage down-scale (40 px → 160 px wide → full size, `imageSmoothingEnabled`) with a 22 % dark overlay, and once a hand (Level 5/6) or the affected shoulder/elbow/wrist (Level 3/4 pose) is detected a rounded sharp window (bounding box + 28 % padding, min 18 % of the frame) shows the participant's hand at full clarity. Mirror mode is honoured. The game screen (selfie preview under the game) is unchanged in this release.
- Assets prepared for v100: `img/fridge_apple.png`, `img/fridge_durian.png` (transparent PNGs from the therapist's photos; not yet referenced).
- Tests: new `tests/v99-hand-check-lock-privacy.test.mjs` (10 tests: constants and scope, settings UI visibility/default, OFF admits opposite label and keeps the locked hand, ON lock override, size gate + 3 s forget, 400 ms far re-acquisition, lock survives a round / cleared by reset / Level 4 strict, privacy toggle). Seven build-marker tests updated.
- Validation: full Node suite **510 total / 507 passed / 0 failed / 3 intentional skips** in four bounded groups, `tools/checkjs.sh`, service-worker syntax and `git diff --check` passed; `dist/public` rebuilt with aligned `v99-20260904-hand-check-switch-lock-privacy-blur` markers; public-isolation test and clean static-server boot (`window.__qa` undefined, no page errors); iPad Playwright QA at 820×1180 and 1180×820 with a fake camera device (settings ON/OFF, Level 4 block hidden, calibration blur ON / sharp window / OFF) with visually inspected screenshots.
- Limitation: the blur strength is fixed (40 px source width); a face very close to the camera and very large in frame remains recognisable in outline only. The sharp window follows the detected hand bounding box, so a face directly behind the hand would be shown inside that window.

## 2026-09-04 v100 Calibration privacy: participant-only person segmentation (therapist clarification of request D-1)
- Therapist clarification after v99: the participant should be fully visible, and everything else in the background — including other patients — should be blurred like a video-call background. v99 only revealed the detected hand.
- Implementation: MediaPipe `ImageSegmenter` with the local `vendor/mediapipe/models/selfie_segmenter.tflite` (250 KB, shipped in `vendor`, copied to `dist/public`, listed in `offline-assets.js`). Same `vision_bundle.mjs`/wasm as the hand and pose models; delegate follows `preferredHandDelegate()` with CPU fallback. The segmenter receives a 192 px-wide down-scaled copy of the frame (`privacySegInput`), never the full camera frame, and each `ImageSegmenterResult` is closed after use.
- Participant-only selection: the confidence mask is thresholded at 0.5 and split into 4-connected components (`privacyPersonComponent`). The component connected to the tracked wrist (hand landmark 0, or the affected wrist for Level 3/4 pose) is revealed; the search snaps to the nearest person pixel within 8 % of the frame width; the seed is remembered for 2.5 s after detection drops. Without a seed the largest component is used. A second person elsewhere in the frame therefore stays blurred even when the model classifies them as a person.
- Rendering order in `startCalibLoop`: blurred frame (v99) → participant layer (`drawPrivacyPersonLayer`: video drawn through the mask with `destination-in`, 3 px edge feather, mirror-aware) → hand window (v99, kept so the tracked hand is always sharp even if the segmenter misses it). Segmentation is throttled to one run per 100 ms (250 ms when the EMA cost exceeds 50 ms); the layer redraws every frame from the latest mask. Model load failure sets `privacySegmenterFailed` and the screen falls back to v99 behaviour. `stopCamera` and calibration entry reset the mask/seed.
- Game screen selfie preview unchanged (calibration screen only, as requested).
- Tests: new `tests/v100-privacy-person-mask.test.mjs` (5 tests: model/constant contracts, draw order and resets, component picker with seed/no-seed/snap/far-seed cases, empty masks, toggle + QA layer). `tests/v99-hand-check-lock-privacy.test.mjs` updated (window points variable rename; "no extra model" contract removed). Seven build-marker tests updated. QA hooks `privacyPersonComponent`, `privacySegState`, `setPrivacyPersonMask` (source build only).
- Validation: full Node suite in four bounded groups — 515 tests, 512 passed, 3 intentional skips, 0 failed (four load-induced failures in group 4 — the isolation test racing the concurrent dist rebuild and one timing-based v98 continuity test — passed on an isolated rerun), `tools/checkjs.sh`, service-worker syntax, `git diff --check`; `dist/public` rebuilt with aligned `v100-20260904-privacy-person-segmentation` markers (192 files incl. the model); public-isolation test and clean static-server boot (`window.__qa` undefined, no page errors); iPad Playwright QA at 820×1180 and 1180×820 with a fake camera device — the real segmenter loaded in ~9 s under software GL and produced masks (no person in the synthetic feed → nothing revealed), and an injected person-shaped mask confirmed the composite (blur → sharp participant → hand window) with visually inspected screenshots.
- Limitation: headless software-GL timings (~760 ms per loop) are not representative; bedside check on the HP laptop with `?perf=1` is needed (`__qa.privacySegState().costMs` in the source build). The selfie segmenter is trained for near-camera subjects; a participant far from the camera (Level 3/4 at 1.4 m) may be partially masked, in which case the v99 hand/arm window still shows the affected limb.

## 2026-09-04 v101 Level 5/6 content update: fridge (apple/durian, 2× food, lit-zone mode), single-garment laundry layouts, rooster plate for basic chopsticks, 3× card instructions (therapist request D-2)
- Therapist requests (Cantonese, 2026-09-04): fridge tofu → apple (photo supplied), add durian (photo supplied), all foods 2× both inside and outside the fridge, a harder fridge mode (no animals) that splits the fridge into six zones with one randomly lit zone (~1/6 area) that must receive the food (different shoulder elevation angles); Level 5 laundry shows one garment at a time so the up-to-four colour baskets can be enlarged and spread across the display; Level 6 laundry shows one garment at a time and clears the rack after six pieces while saying「又有新衫要晾喇」without lag; basic chopsticks uses the same nostalgic rooster plate as complex mode; card-game instruction text 3× without covering the cards; handedness selection stays required.
- Fridge: `imgFridgeApple` / `imgFridgeDurian` (`img/fridge_apple.png`, `img/fridge_durian.png`) added, tofu removed (13 food defs). `FRIDGE_ROUND_SIZE = 6` foods per round. New `state.fridgeDifficulty` (`basic` = any shelf position, `zones` = lit zone) with `#fridgeDifficultyCard` in the Level 5 panel; `fridgeZoneGrid` (3×2 landscape / 2×3 portrait), `fridgeZoneBounds(rect)` (clamps the grid top below the HUD button band — portrait `max(0.13·ch, 150)`, landscape `max(0.09·ch, 70)` — so a lit top-row cell is never hidden under 返回／暫停／停止; top-row cells are therefore slightly shorter than the other rows), `fridgeZoneFrac(zone, rect)`, `fridgeLitZone` (random, never the same zone twice in a row), `drawFridgeZones` (pulsing lit cell). Food radius doubled inside the fridge (`fridgePlacedRadius`); the waiting tray food uses `fridgeTrayVisualRadius` = min(2×, (lane − 36 px label − 8 px)/2.04) with `fridgeBagSpot` placing the photo at the lane top so photo + name label both fit — a true 2× in portrait, ~1.2× in landscape because the tray lane (`fridgeLaneFrac` 0.26/0.33) cannot hold a 368 px sprite without covering the fridge. `drawItemLabel` now clamps the label above the canvas bottom (previously the fridge tray label was clipped in landscape). Pickup radius unchanged. `img/fridge_tofu.png` remains in the repo/dist but is no longer referenced (harmless; removal deferred).
- Level 5 laundry (public patient-cue mode only, `isLaundrySingleGarmentMode`): `laundryConfig` returns `items:1`; `laundrySingleGarmentLayout(cw, ch, n)` places 2–4 baskets (width 0.34–0.44 cw portrait / 0.27–0.36 cw landscape, cap 460 px) away from the HUD band and the single garment (centre-bottom, 210–330 px). Landscape 4-basket layout = two upper baskets near the midline + two lower baskets at the sides. Instruction text「拿起衣物，放入同色衫籃。」. Research / therapist-view layouts untouched.
- Level 6 laundry: one garment on screen; `LAUNDRY_RACK_SLOTS` six evenly spaced slots on an on-screen rail (`railW = min(rw, 0.96 cw)`, `railY` clamped below `hudSafeTop`, garment width ≤ 0.13 railW so six never overlap); `LAUNDRY_RACK_CAPACITY = 6`, after the sixth garment a 1.8 s applause pause (`LAUNDRY_RACK_CLEAR_DELAY_MS`) then the rack clears and `speak(LAUNDRY_NEW_BATCH_TEXT)`; `laundryBatchesCompleted` counted; timer cleared on stop/restart. Complex-mode orders capped at six pieces. v100 baseline had the basic-mode rack drawn 1.6× wider than the canvas, so hung garments were off-screen — fixed by the rail clamp.
- Level 6 chopsticks basic mode: target `{ type:'dimsum_plate', label:'大碟', img:imgRoosterPlate }` (was vector bowl); hints「中央大碗」→「中央大碟」.
- Cards: `CARDS_BIG_CHIP_FONT_PX = 78` (3 × 26 px), `drawCardsBigChip` (auto-shrinks to 94 % width, min 30 px), `cardsBigChipY` (portrait max(0.14 ch, 150 px), landscape max(0.10 ch, 70 px)) keeps the chip below the HUD buttons and above the card field (0.27 ch). Level 6 card sorting gets `drawLevel6CardsChip`「♥ 放紅心牌堆　♠ 放黑桃牌堆」and the instruction bubble text fixed to「拿起啤牌，放到相同花色牌堆。」(was「放到右邊收牌區」, which described the wrong game).
- Tests: new `tests/v101-level56-visual-updates.test.mjs` (6 tests: layout geometry non-overlap across five viewports, rack constants, rooster plate, chip size/position, L6 chip). Updated `v71-laundry-order`, `v72-fridge`, `v81-patient-usability`, `v82-layout-difficulty-fix` for the new slots/rail/fridge defs. Suite in four bounded groups: 530 passed, 3 intentional skips, 0 failed (`v72-fridge` gained a HUD-clamp test; the tray-radius test now also asserts the name label fits). `tools/checkjs.sh` OK, `node --check service-worker.js`, `git diff --check` clean. Markers `v101-20260904-level56-fridge-laundry-cards` ×3, seven marker tests updated, HUD `perf v101`.
- Public build: `dist/public` rebuilt (sanitized index 713 993 bytes, 192 files); isolation test passed after build; boot check on a fresh static server `typeof window.__qa === 'undefined'`, no console errors, `#fridgeDifficultyCard` present, no research UI.
- iPad Playwright QA (820×1180 / 1180×820): fridge basic + zones, L5 laundry tiers 1–4, L6 rack with 5 and 6 garments, basic chopsticks, L5/L6 cards — screenshots visually inspected in `ych_rehab_qa_artifacts/v101/`.

## 2026-09-05 v102 Hong Kong theme「港式神功修煉」, Level 2 card archived, therapist-cartoon Level 3 demo, chopstick slot fix, participation certificate (therapist request D-3)
- Therapist requests (Cantonese, 2026-09-04/05): dim-sum items must not overlap in the chopstick game; kung-fu themed titles for the landing page and Levels 3–6; a printable certificate after day 10; then five revisions — (1) remove the black edge left of the beef ball, (2) hide (not delete) the FTHUE Level 2 card, (3) turn the therapist cartoon from the Level 2 photo into the Level 3 animated demo, (4) swap「中風上肢復康訓練」/「港式神功修煉」so the clinical title is above and larger, (5) certificate wording: 「參與嘉許狀」,「完成十天的」, no line after 祝賀, 『FTHUE-HK 港式神功修煉』遊戲, no stage names, blank month/day with 2026 kept, transparent logo.
- Chopsticks (Level 6 dim-sum, basic + complex): `makeFoodAt` now places the three plate foods on fixed `slotRatios` (landscape `[0.20,0.30] [0.50,0.34] [0.80,0.30]`, portrait `[0.22,0.45] [0.50,0.45] [0.78,0.45]`) chosen by active-count offset, with the previous grid as fallback, so foods never overlap on any viewport. `img/beefball_real.png` cleaned (chopsticks and dark rim removed by ellipse fit + TELEA inpaint; faint colour bleed at the rim remains).
- Landing page: title block = h1 仁濟醫院職業治療部 → h2.service-title 中風上肢復康訓練 (clamp 20–25 px) → p.brand-title FTHUE-HK 港式神功修煉 (clamp 16–19 px) → p.motto 欲要成功，必先勤功！ → 請選擇 Level 開始修煉. Level 3–6 cards: `<h3 class="kungfu">` 佛光初現／大鵬展翅／如來神掌／萬佛朝宗 with slogans (`.lv-kungfu-sub`) and the clinical name kept in `.lv-clinical`; in-game/result headers still use the clinical names. English strings added to `localization.js` (own renderings of the kung-fu names).
- Level 2: card marked `level-card--archived hidden data-archived-level="2"` (display:none). All Level 2 code, ids, the controller module and the GIF remain; research mode (`#researchLevel`) unaffected. Tests updated to assert the card exists but is not laid out.
- Level 3 active demo: new `img/advanced/level3_therapist_shoulder_30_60.gif` (660×570, 4 frames 0→30→60→30°, ~2.6 s loop) generated from the therapist cartoon cut out of the Level 2 photo (seated side view, cup in the right hand, elbow straight); the assisted demo keeps the SVG, and `shoulder_active_30_60.svg` is retained on disk.
- Certificate: new `certificate.html` (public only; copied by `scripts/build-dist.sh`), A4 landscape `@page`, vertical writing, ink-wash background `img/cert/inkwash_bg.jpg`, 回紋 double border, 直排「證書」+ 中風上肢復康訓練／參與嘉許狀, body text as approved, signature 仁濟醫院職業治療師　鄧姑娘 ／ 二〇二六年　月　日 (year from JS, `?year=` override, month/day blank for handwriting), transparent department logo `img/cert/yan_chai_logo_full.png` bottom-left, 「列印／儲存 PDF」button. Entry: dashed「頒發參與嘉許狀」link (`#lnkCertificate`, new tab) under the level cards on the landing page. No day-N picker (names/dates are handwritten, so nothing to enter).
- Tests: new `tests/v102-kungfu-theme-certificate.test.mjs` (8 tests: markers, title order/size, L2 archived, kung-fu names + EN, L3 GIF, certificate wording/link/build copy, RGBA logo, chopstick slots). `ui-layout` (L2 hidden, headings, 44 px targets skip archived L2, L3 GIF) and `shoulder-flexion-levels` (GIF reference) updated; seven marker tests updated. Suite in four bounded groups: 538 passed, 3 intentional skips, 0 failed. `tools/checkjs.sh` OK, `node --check service-worker.js`, `git diff --check` clean. Markers `v102-20260905-kungfu-theme-certificate` ×3, HUD `perf v102`.
- Public build: `dist/public` rebuilt (sanitized index 717 309 bytes, 196 files incl. `certificate.html`, `img/cert/*`, the new GIF); isolation test passed after build; fresh static server boot `typeof window.__qa === 'undefined'`, no research UI, certificate link present, GIF loads (naturalWidth 660).
- iPad Playwright QA (820×1180 / 1180×820) on dist: landing title block, four visible cards (Level 2 absent), Level 3 therapist GIF, certificate link; certificate print PDF (A4 landscape, 1 page) visually inspected — `ych_rehab_qa_artifacts/v102/`.
- Limitations / notes: Level 2 is hidden, not removed; certificate Latin text (FTHUE-HK) is rotated sideways in the vertical layout; printing requires「背景圖形」enabled in Safari/Chrome; GIF is three key poses (no in-between frames).

## 2026-09-05 v103 Level 3 therapist demo GIF: white running shoes, palmar gross grasp (therapist request)
- Therapist request: in the Level 3 demo the therapist should wear white running shoes (not nursing shoes, no white socks) and the fingers should wrap the body of the cup rather than pinch the handle, because FTHUE Level 3 patients usually use a gross palmar grasp.
- Implementation: regenerated the three-pose sheet (0°/30°/60°) from the same therapist cutout with a handle-less cup held in a whole-hand palmar grasp, white sneakers, trouser hems to the shoe, no socks; rebuilt `img/advanced/level3_therapist_shoulder_30_60.gif` with the same spec (660×570, frames 0→30→60→30°, 750/450/950/450 ms, 128-colour palette, ~255 KB). No markup or logic changes.
- Markers bumped to `v103-20260905-l3-demo-palmar-grasp` ×3 (so the service-worker cache refreshes the GIF), HUD `perf v103`; eight marker tests updated.
- Validation: four test groups 538 passed / 3 skipped / 0 failed; `tools/checkjs.sh`, `node --check service-worker.js`, `git diff --check` clean; `dist/public` rebuilt (196 files), isolation test 5/5 after build, fresh static server: `window.__qa` undefined, 4 visible cards, GIF naturalWidth 660; iPad 1180×820 and 820×1180 screenshots inspected (`ych_rehab_qa_artifacts/v102/v103-home-*.png`).

## 2026-09-05 v104 Landing-page copy simplification and horizontal certificate (therapist request)
- Therapist request: lead line「請選擇 Level 開始修煉」→「請選擇 Level」; 「肩」→「膊頭」on the Level 3/4 cards; remove「患臂離桌｜個人化高位主動活動」(Level 4),「患手握放練習」(Level 5) and「患手三點捏握功能任務」(Level 6); captions under the Level 3/4 demos →「拿杯 (active shoulder flexion)」and「雙手舉棒 (active-assisted shoulder flexion)」; certificate text horizontal instead of vertical.
- Implementation: landing-card copy edited in `index.html` only (in-game headers, research-mode labels and camera-setup hints are untouched); five new EN strings in `localization.js` (old keys retained). `certificate.html` rewritten to a horizontal layout: centred「證書」/ 中風上肢復康訓練 / 參與嘉許狀 with a short rule, left-aligned body with 2-em paragraph indents, signature block bottom-right, transparent logo bottom-left; wording unchanged from v102; page title updated.
- Tests: `ui-layout`, `v102-kungfu-theme-certificate`, `language-switch`, `shoulder-flexion-levels` assertions updated for the new copy and optional `.lv-clinical`; markers bumped to `v104-20260905-landing-copy-horizontal-cert` ×3, HUD `perf v104`.
- Validation: four groups 538 passed / 3 skipped / 0 failed; `tools/checkjs.sh`, `node --check service-worker.js`, `git diff --check` clean; `dist/public` rebuilt (196 files), isolation 5/5 after build, fresh static server: `window.__qa` undefined, no research button, 4 cards, expected captions; iPad 1180×820 / 820×1180 screenshots and certificate A4 landscape PDF (1 page) inspected (`ych_rehab_qa_artifacts/v102/v104-*`).

## 2026-09-05 v105 Therapist cartoon GIFs for all Level 3/4 demos and orange Level tags (therapist request)
- Therapist request: Level 3 cup GIF = frames 1+2 of the approved sheet (0°→30°); Level 4 cup GIF = frames 1→2→3→lift higher (0°→30°→60°→90°); add a matching「舉棒」(active-assisted, both hands on the yellow weighted bar) GIF for Level 3 and Level 4 using the same concept; every「FTHUE Level」tag in the brand orange (same as the title) and bold.
- Assets: two 4-panel sheets generated from the approved v103 character (`l3l4_cup_sheet4.png` side view, `l3l4_bar_sheet4.png` side view rotated ~30° so both hands and the full yellow bar with black end caps are visible, elbows straight; a front-view draft was rejected by the therapist) → four GIFs in `img/advanced/`: `level3_therapist_cup.gif`, `level3_therapist_bar.gif` (2 frames, 900/1000 ms), `level4_therapist_cup.gif`, `level4_therapist_bar.gif` (0°→30°→60°→90°→60°→30°, 800/450/450/950/450/450 ms), all 660×570, 128 colours, 115–383 KB. v103 `level3_therapist_shoulder_30_60.gif` removed; the four `shoulder_*.svg` files are retained but no longer referenced.
- UI: `.level-card .lv-tag` now plain text — orange `var(--orange)` words, transparent background, weight 900, 15 px (therapist rejected the orange-pill/white-text draft); alt texts updated to palmar grasp / bar wording.
- Tests: `ui-layout`, `v102-kungfu-theme-certificate` (new GIF set + orange-tag test), `shoulder-flexion-levels` updated; markers bumped to `v105-20260905-therapist-gifs-orange-tags` ×3, HUD `perf v105`.
- Validation: four groups 539 passed / 3 skipped / 0 failed; `tools/checkjs.sh`, `node --check service-worker.js`, `git diff --check` clean; `dist/public` rebuilt (199 files), isolation 5/5 after build; fresh static server: `window.__qa` undefined, no research button, all four GIFs load (660 px), all five tags colour rgb(224,123,57), transparent background, weight 900; iPad 1180×820 / 820×1180 screenshots inspected (`ych_rehab_qa_artifacts/v102/v105-*`).

## 2026-09-05 v106 Flower names/artwork and 荃灣保齡球場 sign above the pins (therapist request)
- Therapist request: flower names 紅玫瑰／橙玫瑰／粉玫瑰／黃菊花／橙菊花／雛菊（删「小」）／百合／蘭花; new 雛菊／百合／蘭花 pictures with no dropped petals; the「荃灣保齡球場 · 懷舊風情」logo placed above the bowling pins during the bowling game as an orientation-to-place cue for elderly patients.
- Flowers: `FLOWER_KINDS` names `粉紅玫瑰`→`粉玫瑰`, `小雛菊`→`雛菊`; `img/flower_06/07/08.png` regenerated from the therapist photos (border flood-fill white removal, 200 px max edge, 256-colour PNG, 9–10 KB each).
- Bowling: new `img/bowling_sign.png` (845×428 transparent, 62 KB) drawn by `drawBowlingSign()` after the background and before the pins. `bowlingLaneGeometry` now returns `ballTopY`, `pinTopY` and a sign rect: band from the DOM HUD (landscape 84 CSS px / portrait 156 CSS px, scaled to canvas px) down to 8 px above the back-row pin tops, centred on the lane, capped so it never overlaps the 現在／目標 panel (x ≥ 262 CSS px); text fallback「荃灣保齡球場」if the PNG has not loaded. To open that band the rack sits at `pinBaseY=ch*0.540` (was 0.390) with pins `topH*0.40` (was 0.45; still ~54 % taller than the v80 0.26), and the ball rest point (`top` of the progress lane, public only, and the roll `startY`) follows the rack via `ballTopY=pinBaseY-ch*0.05`. Angle judgement, strike state machine and research mode unchanged.
- Tests: new `tests/v106-flowers-bowling-sign.test.mjs` (names, artwork sizes, sign asset/draw order/fallback, ball rest point, v73 hand-off contract); `v73-bowling` geometry test updated (pinBaseY 0.540, sign band/centre/width assertions, loader stubs `imgBowlingSign`, `gameCanvas`); `v81`/`v82` pin-size regexes updated; markers bumped to `v106-20260905-flowers-bowling-sign` ×3, HUD `perf v106`.
- Validation: four groups 544 passed / 3 skipped / 0 failed; `tools/checkjs.sh`, `node --check service-worker.js`, `git diff --check` clean; `dist/public` rebuilt (200 files, sign and flowers in `offline-assets.js`), isolation 5/5 after build; fresh static server: `window.__qa` undefined, no page errors, sign served 200; iPad 1180×820 / 820×1180 Playwright screenshots of bowling start/roll/strike and the flowers palette inspected (`ych_rehab_qa_artifacts/v102/v106-*`).

## 2026-09-07 v107 Lone-hand admission and grasp stability (therapist request)
- Therapist report (HP ProBook 440 G8, Windows 11, Edge, 720p webcam, participant inside 1 m, 30 fps / 10 ms tracking, GPU healthy): in public Level 5 the cursor disappeared for seconds mid-game and the ✋/✊ cue flickered continuously — "完全 lag" rather than slow frames. The `?perf=1` overlay showed the ONLY visible hand being rejected by the v99 size gate (大小拒絕 26) and far gate (遠處拒絕 22) with a label score of 0.58 hovering at the 0.55 floor; each rejection ran out the 750 ms grace and cleared the cursor, and the 60 ms (2-frame) grasp confirmation let the open/closed cue flip on single misclassified frames. Therapist asked for "唔好咁嚴但係又玩到".
- Admission (public Level 5/6 only, `handLockEnabled()` → `!research.active`): when exactly one hand is visible (`loneHand`), the locked-size window widens to `HAND_LOCK_SIZE_LONE_MIN_RATIO 0.40`–`HAND_LOCK_SIZE_LONE_MAX_RATIO 2.50` and the locked size is forgotten after `HAND_LOCK_SIZE_FORGET_LONE_MS 1000` (a hand resting on the lap and coming back looks bigger); a lone hand with a confident affected label (`admitPath==='strict'`) skips the 400 ms far-from-lock debounce. Frames with ≥2 hands keep every v99 value (0.55–1.90, 3 s, 0.30 / 400 ms) so a helper's hand still cannot be substituted. Fix: `farHandSince` is now reset when the debounced hand is admitted, so a later far appearance is debounced afresh instead of being admitted instantly.
- Grace: `PUBLIC_LEVEL56_DETECTION_LOST_GRACE_MS 1500` via `detectionLostGraceMs()` (public Level 5/67 → 1500 ms, everything else `DETECTION_LOST_GRACE_MS 750`); the tracking loop reads the function. Interactions stay paused during the grace exactly as before (stale open state cannot drop or pick up).
- Grasp cue: `PUBLIC_LEVEL5_GRASP_CONFIRM_MS 180` in `stabiliseDetectedGesture` for public Level 5 grasp (~6 frames at 30 fps; was the literal `GESTURE_CONFIRM_MS 60`). Level 6 tool gestures already used 180 ms; research keeps 60 ms.
- Tests: new `tests/v107-lone-hand-grasp-stability.test.mjs` (constants, research guards, 204 ms flip / flicker immunity through `__qa.interpretHand`, 1.5 s grace behaviour, Level 4 keeps 750); `v99` lock tests rewritten for lone vs crowded size gate and lone-strict / ambiguous / crowded re-acquisition; `v98` stabiliser regex; `level67-interactions` wrong-hand case shows the wrong hands for 1700 ms; QA probe `__qa.detectionLostGraceMs()`; markers bumped to `v107-20260907-lone-hand-grasp-stability` ×3, HUD `perf v107`.
- Validation: four groups 549 passed / 3 skipped / 0 failed (59 files); `tools/checkjs.sh`, `node --check service-worker.js`, `git diff --check` clean; `dist/public` rebuilt (200 files), isolation 5/5 after build; fresh static server: `window.__qa` undefined, marker present, no page errors; Playwright iPad 820×1180 / 1180×820 and laptop 1413×653 Level 5 fridge/dimsum screenshots at 1 s after a detector miss show the cursor still held with `perf v107` (`ych_rehab_qa_artifacts/v107-*`).

## 2026-09-07 v108 Level 6 衣夾放手放寬與成績單卡通 (therapist request)
- Therapist report (stroke participant, affected hand, calibration all three steps ticked, public Level 6 real-peg task): items could be PICKED UP but never PUT DOWN — "拎得起，但放手都放唔低". Root cause: release required BOTH digit ratios to clear `nearExit`/`farExit` ≈ 62% of the calibrated closed→open range (v70 literal, adaptive lowering only after enough in-play samples); a hemiparetic hand that opens partially (≈45–55% of the calibrated range on the weaker digit) never reached both points, while entry (`enter`) was met easily.
- Release (public real-peg only, gated by `publicPegReleaseRelaxationEnabled()` = `!research.active && isLevel6RealToolTask()`; calibrated ranges required, chopstick flex path untouched): `PUBLIC_PEG_RELEASE_RATIO 0.50` / `PUBLIC_PEG_REARM_RATIO 0.62` for the calibrated exit/open points; new decisive-digit path `decisiveReopen` — one digit reopens past its re-arm point while the other has still moved ≥ `PUBLIC_PEG_DECISIVE_OTHER_RATIO 0.30` of its own range (both digits must move). Pair-baseline guard `publicPegNearFloor()` = min(nearClosed + 0.62·R, farClosed + `PUBLIC_PEG_PAIR_MARGIN_RATIO 0.12`·R) floors every relaxed NEAR threshold so a single static digit + one drifting landmark can never release an item (never looser than v107 against single-finger drift). Adaptive lowering (`publicPegEffectiveThresholds`) only moves thresholds DOWN towards the observed in-play range, never below `PUBLIC_PEG_ADAPT_FLOOR_RATIO 0.25` of the calibrated range and never touching `enter`. Research mode keeps the 0.62/0.74 literals verbatim; Level 5 untouched.
- HUD: `?perf=1` overlay gains a 衣夾 line (`framePerfToolSnapshot()`, from `lastToolPinchLive` set in `computeToolPinchState`, dropped when >1500 ms old): `衣夾 近指 0.366 放手≥0.325 張開≥0.339  遠指 0.404 放手≥0.364 張開≥0.377  門檻 校準+自適應降低`. The overlay is now hidden explicitly in `endGame` (it was only repainted inside the game loop, so it used to linger over the result screen). HUD string `perf v108`.
- Result screen: two cheering therapist cartoons (`img/advanced/result_cheer_like.png` 250×720 thumbs-up, `img/advanced/result_cheer_go.png` 278×720 fist-pump, generated from the therapist's two reference photos, cropped to equal figure scale, explicit width/height attributes) flank the `.result-card` inside a new `.result-stage#resultStage` row; width `clamp(96px,15vw,190px)`, wrap above the card under 700 px; hidden via `.result-cheer[hidden]` / `.result-stage.research-mode .result-cheer` — `endGame` toggles `research-mode` on the stage so the research/pilot flow is visually unchanged. Alt text present; images are `loading="lazy"`.
- Result screen scroll fix (pre-existing since v107 verified against a v107 copy): with the movement-review panel shown the ~940 px card was centred inside `#screen-result` and its top sat 55 px above the viewport on iPad 1180×820 (unreachable, `overflow-y:auto` cannot scroll negative). `#screen-result{align-items:center;justify-content:flex-start;padding:24px}` + `.result-stage{margin:auto;flex:0 0 auto}` → card top 24 px in landscape/laptop, 171 px in portrait, still centred when short.
- Lesson (sanitizer): `scripts/sanitize-public.cjs` `sanitizeCss` drops any CSS rule whose header (including the comment above it) matches /research|pilot/i. The first `.result-stage{}` comment said "research-mode" and the whole rule vanished from `dist/public`, breaking the row layout only in the public build. Comment reworded ("strict-flow class"), rules split, and `tests/v108-peg-release-relaxation.test.mjs` now asserts the split rules exist and the `.result-stage{` header carries no research/pilot words. Never put those words in CSS comments/selectors meant for the public build.
- QA hooks (source only, stripped from dist): `__qa.perfOverlayRefresh()` (resets the 500 ms throttle, repaints, returns overlay text) and `pinchLive` / `perfTool` / `relaxOn` fields in `__qa.level6ToolState()`. In QA every RAF pass is stale (no camera), so the lost branch clears `lastToolPinchLive` between evaluates; screenshots must be taken within the throttle window right after the synchronous frame burst.
- Tests: new `tests/v108-peg-release-relaxation.test.mjs` (13: constants, gate, pair floor, adaptive floor/direction, decisive-digit release, research literals intact, result-stage markup/CSS, sanitizer-safe comment); markers `v108-20260907-peg-release-cheer-cartoons` ×3 (index `LEVEL_APP_BUILD`, SW `CACHE_VERSION`, manifest start_url) with the 8 marker tests and the `/perf v108 {2}/` regex updated.
- Validation: four groups 562 passed / 3 skipped / 0 failed (60 files: 113 + 168/171 + 172 + 109); `tools/checkjs.sh` 11 blocks OK, `node --check service-worker.js`, `git diff --check` clean; `dist/public` rebuilt (202 files), isolation 5/5 after build; dist: markers ×3, `.result-stage{` present, `__qa` absent, `window.__qa` undefined on a fresh static server; Playwright iPad 820×1180 / 1180×820 and laptop 1413×653: public result screen shows both cartoons with no horizontal overflow and card top ≥ 24 px, research result screen hides them, dist row layout renders the 250×720 / 278×720 assets, peg HUD screenshot shows the 衣夾 line (closed grasp near .270 → open release true) — `ych_rehab_qa_artifacts/v108/v108-qa-contact-sheet.png`.

## 2026-09-07 v109 成績單卡通等高與試玩模式排版 (therapist request)
- Therapist feedback on v108: 「個藍色女仔要同個男仔差唔多高度」, and the department uses 試玩 mode, so the result card has no video panel and is short (~393 px).
- Assets: both cartoons re-composed on one 297×771 transparent canvas. The fist-pump figure is scaled ×1.069 so head-top→feet (716 px) matches the thumbs-up figure; feet sit on the same baseline (y 768), head tops at y 49/51. Equal canvas ⇒ equal rendered scale under any width clamp.
- Markup/CSS: each `<img>` now sits in a `.result-cheer` slot `<div>` (`resultCheerLikeSlot` / `resultCheerGoSlot`) with `align-self:stretch; position:relative`; the image is `position:absolute; width:100%; height:100%; object-fit:contain; object-position:center bottom`, so the figures are never taller than the card (trial mode: figures 393 px = card height on iPad landscape / laptop) while still bottom-aligned next to a tall card (video panel: 459 px on iPad landscape, width-limited). `<700px` wrap keeps static images above the card. Hidden rules for `[hidden]` / `.research-mode` unchanged (they target the slots).
- Markers `v109-20260907-cheer-cartoon-equal-height` ×3 (index `LEVEL_APP_BUILD`, SW `CACHE_VERSION`, manifest start_url) + 8 marker tests, `/perf v109 {2}/`, HUD `perf v109`; `tests/v108-peg-release-relaxation.test.mjs` updated for the slot markup, 297×771 attributes, `align-self:stretch` and `object-fit` rules (13/13).
- Validation: four groups 562 passed / 3 skipped / 0 failed (60 files: 113 + 168/171 + 172 + 109); `tools/checkjs.sh` 11 blocks OK, `node --check service-worker.js`, `git diff --check` clean; `dist/public` rebuilt (202 files), isolation 5/5 after build; dist markers ×3, `.result-cheer img{` rule present, `__qa` absent, `window.__qa` undefined on a fresh static server; Playwright iPad 820×1180 / 1180×820 / laptop 1413×653 × {trial, video, research} on source and trial on dist: both figures identical rendered size and bottom (e.g. landscape trial 151×393 each, bottom 607 = card bottom), research hides both, no horizontal overflow, no page errors — `ych_rehab_qa_artifacts/v108b/v108b-qa-contact-sheet.png`.

## 2026-09-07 v110 晾衫衣夾握持穩定（拎起 40% ＋ 放手閘） (therapist bug report)
- Therapist feedback on v108/v109 at bedside: 「晾衫遊戲我淨係攞住隻夾就已經係偵測鬆開同揸實衣夾」— simply holding the real peg flipped held/released every confirmation window; calibration ticks were all green. 「我記得好耐之前係偵測到㗎」 — correct: v107 worked.
- Root cause (owned as a v108 regression): v108 lowered the per-digit release points to 50 % of each digit's range (decisive path ≈ 40 % combined, adaptive floor down to 25 %), while the combined ENTRY stayed at `closedMean + gapC*0.56`. With `isPinching = prev ? !releaseConfirmed : closeConfirmed`, a static aperture between the release points and the entry point satisfies both `ratio <= enter` and `bothReopened`/`decisiveReopen`, so the state inverts every 180 ms. In v107 release (0.62) sat above entry (0.56), so the overlap did not exist.
- Fix (public peg task only, `publicPegReleaseRelaxationEnabled()`): `PUBLIC_PEG_ENTER_RATIO = 0.40` — calibration now stores `enter = closedMean + gapC*enterRatio` (0.56 kept for research/other tasks) plus `comboClosed`/`comboRange`; `PUBLIC_PEG_HYSTERESIS_RATIO = 0.10` — `publicPegReleaseGate(t) = enter + comboRange*0.10` (legacy object without `comboRange`: `enter + 1e-6`, still strictly above entry); `releaseConfirmed = (bothReopened || decisiveReopen) && pegGateOpen` where `pegGateOpen = ratio >= gate`. Net behaviour: squeeze to ≤ 40 % picks up; anything between 40 % and 50 % is a dead band (a held peg stays held, an open hand never picks up); reopening the combined aperture to ≥ 50 % (≈ both digits at their v108 50 % points) releases. Chopstick flex path, research mode, Level 5 untouched.
- HUD (`?perf=1`): extra line `衣夾 合併 <ratio> 拎起≤<enter> 放手閘≥<gate>` via `framePerfToolSnapshot()` (`lastToolPinchLive` now records `enter`/`gate`).
- Tests: new `tests/v110-peg-hold-hysteresis.test.mjs` (6): source wiring; static-hold sweep 0.20–0.70 combined (equal digits, spreads 0/0.05/0.12/0.30, and with the adaptive tracker forcing the lowest release points) from prev=true and prev=false — zero flips at every aperture; regression case reproducing the v108 calibration object (near 0.35 / far 0.38 vs entry 0.372) now stays held; pick-up / light-hold / dead-band / 50 % release / decisive release still behave; gate inert for non-peg tasks and research. `tests/v108-peg-release-relaxation.test.mjs` CAL objects re-derived for the 40 % entry (`enter 0.34, comboClosed 0.26, comboRange 0.20`; wide `0.362/0.282/0.20`), decisive case moved to near 0.34 so the combined aperture (0.362) clears the gate, source assertions updated to `enterRatio` and `&& pegGateOpen` (13/13).
- Markers `v110-20260907-peg-hold-hysteresis-gate` ×3 (index `LEVEL_APP_BUILD`, SW `CACHE_VERSION`, manifest start_url) + 8 marker tests, `/perf v110 {2}/`, HUD `perf v110`.
- Validation: four groups 568 passed / 3 skipped / 0 failed (61 files: 113 + 168/171 + 171 + 116); `tools/checkjs.sh` 11 blocks OK, `node --check service-worker.js`, `git diff --check` clean; `dist/public` rebuilt (202 files), isolation 5/5 after build; dist markers ×3, gate logic present in the minified bundle, `__qa` absent; Playwright iPad 820×1180 / 1180×820 / laptop 1413×653 on source with `?perf=1`: synthetic v110 calibration, squeeze → held (1 transition), 90 frames (3 s) held at the exact v108 flicker aperture (near 0.35 / far 0.38, combined 0.3596) → 0 transitions even with adaptive lowering active (HUD shows digit release 0.312/0.342 below entry 0.340, gate 0.360), 90 frames light hold → 0 transitions, reopen to 0.40/0.44 → released (1 transition), 60 frames open → 0 transitions, no page errors — `ych_rehab_qa_artifacts/v110/v110-qa-contact-sheet.png`.

## 2026-09-07 v111 試玩完結版面改為「訓練完成」 (therapist request)
- Therapist: 「試玩嗰度可唔可以都變成訓練完成？…唔使講不錄影嗰啲字眼…費事好似此地無銀三百両」. The pilot runs every session in 試玩 mode (no recording, privacy), so for the patient it IS the training session; mentioning "not recording" only draws attention. Recording words should appear only when recording is genuinely running (訓練 mode in future).
- Change (result screen only, `endGame()`): `resultTitle` is `訓練完成` / `Training complete` in both session modes (was `試玩完成` / `Trial complete` in trial); `resultContext` in trial mode now uses the same `Level tag · theme title` line as training (was `· 試玩 · 不錄影／不提示` / `· Trial · no recording or therapist alerts`). Research-mode context line (`participantId · Session n · …`) untouched. Mode buttons, their aria-labels and the training-mode `無聲錄影中 · 不錄頭部` indicator (shown only when `startMovementRecording()` actually starts, i.e. never in trial) unchanged.
- Tests: new `tests/v111-trial-result-training-complete.test.mjs` (3): title assignment, absence of `試玩完成` / `Trial complete` / `不錄影／不提示` / `no recording or therapist alerts`, shared context line, research context and mode-button testids intact.
- Markers `v111-20260907-trial-result-training-complete` ×3 + 8 marker tests, `/perf v111 {2}/`, HUD `perf v111`.
- Validation: four groups 571 passed / 3 skipped / 0 failed (62 files: 113 + 168/171 + 164 + 126); `tools/checkjs.sh` 11 OK, `node --check service-worker.js`, `git diff --check` clean; `dist/public` rebuilt (202 files), isolation 5/5 after build; dist markers ×3, old trial wording absent from the bundle, `__qa` absent; Playwright on source (laptop 1413×653 first, then iPad 1180×820 / 820×1180): real `試玩` button for Level 6 → QA `startGame(peg, 3 s)` → virtual clock → `endGame()`: title `訓練完成`, context `FTHUE Level 6 · 衣夾晾衫`, recording indicator not shown, movement review hidden, no forbidden wording, no page errors; dist: `試玩` button lands on the game library as before — `ych_rehab_qa_artifacts/v111/v111-qa-contact-sheet.png`.

## 2026-09-12 v112 公開版移除錄影功能；「試玩」改名「訓練」 (therapist / IRB request)
- Therapist: 「maybe i better delete the recording function on the website? i am afraid the IRB members will not trust me… change the title of 試玩模式 into 訓練模式 and delete the original 訓練模式 (because the original 訓練模式 has recording… not ethical to record HA patients)」. Clarified: the single remaining button behaves 「同而家嘅所有玩法一樣樣，不過冇錄影」; recording code 「只從公開版移除」.
- Mode buttons (5 `.trial-actions` groups, L2/L3/L4/L5/L6): the `data-session-mode="trial"` button is now labelled `訓練` (aria `FTHUE Level N 訓練`); the recording `data-session-mode="training"` button is relabelled `訓練＋錄影` in source and wrapped in `PUBLIC_BUILD_REMOVE_START: recording training mode` markers, so the public build has exactly one button per level (`.trial-actions button:only-child{ grid-column:1 / -1 }` makes it span the card). Internal identifiers (`trial`, `button-mode-trial-N`, `isTrialMode()`) unchanged to avoid churn.
- Recording module (`movementRecording`, `MediaRecorder`, head-excluded canvas stream, `#recordingIndicator`, `#movementReview` panel + download/delete controls, indicator CSS) wrapped in `PUBLIC_BUILD_REMOVE` markers. New `movementRecordingApi` facade (`available/clear/start/stop`) is the only thing call sites touch; in the public build it is inert and `beginSessionMode()` / `exitToLevelSelection()` force `sessionMode='trial'`, so no code path can record. Research block (`recording_status` params) untouched in source.
- Sanitizer (`scripts/sanitize-public.cjs`): CSS drop for `recording-indicator|movement-review` headers; fail-closed guards on public index for `MediaRecorder|captureStream|createHeadExcluded|recordingIndicator|movementReview|MovementVideo|movementRecording.|downloadMovementVideo`, `data-session-mode="training"|button-mode-training`, and wording `錄影|無聲錄|不錄頭部|試玩|Trial mode|Silent recording`; `sanitizePublicLocalization` also drops recording/試玩/Trial dictionary lines and fails if any remain.
- Wording: `fthue-adaptive-progression.js` practice strings drop 試玩 (`連續成功`/`連續失敗`/`練習進度`/`只顯示練習次數，不提供級別建議。`; EN `Consecutive successes` etc.); `localization.js` removes dead `試玩 · 不錄影／不提示` / `試玩完成`, adds `訓練＋錄影 → Training + recording` (source-only label; scrubbed from public localization).
- Tests: new `tests/v112-public-no-recording.test.mjs` (5; last one reads `dist/public`, skips if not built); `tests/ui-layout.test.mjs`, `tests/v78-public-build-isolation.test.mjs` (public flow now clicks the `trial` button), `tests/adaptive-progression.test.mjs` updated. `__qa.state()` now exposes `sessionMode` (source only).
- Markers `v112-20260912-public-no-recording` ×3 + 8 marker tests, `/perf v112 {2}/`, HUD `perf v112`.
- Validation: four groups 576 passed / 3 skipped / 0 failed (63 files: 113 + 168/171 + 157 + 138); `tools/checkjs.sh` 11 OK, `node --check service-worker.js`, `git diff --check`, `./scripts/build-dist.sh` 202 files, isolation 5/5, v112 public test 5/5, `__qa` absent from dist. Details: security-reviews/v112-security-review.md. QA sheet `ych_rehab_qa_artifacts/v112/v112-qa-contact-sheet.png`: public build laptop 1413×653 / iPad 1180×820 / 820×1180 — one 訓練 button per level, no `#recordingIndicator`/`#movementReview`, body text has no 試玩/錄影; source build keeps both buttons, trial flow (peg, 3 s) ends on `訓練完成` with `sessionMode:'trial'` and indicator never shown; zero page errors.

## 2026-09-12 v113 公開版移除嘉許狀功能 (therapist / IRB request)
- Therapist: 「我諗要喺公開版取消埋嘉許狀，因為嘉許狀係一種對參加者嘅『回饋／獎勵』，但 Protocol、PIS/ICF、Portal 完全冇提。IRB 對『給參加者的任何物品』好敏感（怕構成誘因）」。Same pattern as v112 recording removal: strip from the **public build only**; keep the feature in the source/research tree for a possible future ethics-approved version.
- `index.html`: the `.cert-entry` entry link (`頒發參與嘉許狀`) is now wrapped in `PUBLIC_BUILD_REMOVE_START/END: participation certificate entry` markers, immediately above the existing `研究模式` marker block.
- `scripts/sanitize-public.cjs`: CSS drop extended to `cert-entry` selectors; new fail-closed HTML guard for `cert-entry|lnkCertificate|certificate\.html|嘉許狀`; `sanitizePublicLocalization` also drops/fails on `嘉許狀` and `Certificate of participation` dictionary lines.
- `scripts/build-dist.sh`: no longer copies `certificate.html` into `dist/public`; added a hard-exclusion guard that fails the build if `dist/public/certificate.html` exists; extended the authoring/research grep guard with the certificate identifiers.
- `certificate.html` itself is untouched and still lives in the repo root for the source/research build; it is simply never copied to `dist/public` anymore.
- Tests: new `tests/v113-public-no-certificate.test.mjs` (6: source markers present, source file kept, build script no longer copies it + fails closed, sanitizer guards present, localization keeps the source label, dist has zero certificate traces — skips gracefully if `dist/public` absent). `tests/v102-kungfu-theme-certificate.test.mjs` updated (build-script assertion flipped; new marker-presence assertion).
- Markers `v113-20260912-public-no-certificate` ×3 + 8 marker tests, `/perf v113 {2}/`, HUD `perf v113`.
- Validation: four groups 582 passed / 3 skipped / 0 failed (65 files: 113 + 168/171 + 155 + 146; one v107 grasp-stability test flaked once on timing under parallel load, reran clean standalone ×3 and the full group rerun was clean — unrelated to this change); `tools/checkjs.sh` 11 OK, `node --check service-worker.js`, `git diff --check`, `./scripts/build-dist.sh` → 201 files (one fewer than v112's 202, `certificate.html` no longer shipped), `tests/v78-public-build-isolation.test.mjs` 5/5 + `tests/v113-public-no-certificate.test.mjs` 6/6 after build. QA sheet `ych_rehab_qa_artifacts/v113/v113-qa-contact-sheet.png`: public build (laptop 1413×653 bottom, iPad 1180×820 / 820×1180 full page) ends after the Level 5/6 cards with zero certificate entry anywhere; source build keeps `頒發參與嘉許狀` + `研究模式` at the same position; zero page errors on all 6 combinations.

## 2026-09-14 v114 公開版移除插花「留念」（打名／簽名／下載 PNG） (therapist / IRB request)
- Therapist: 同 v112/v113 一樣嘅 IRB 邏輯 — 插花活動結尾嘅「留念」畫面（輸入名字、手寫簽名、下載 PNG）冇喺 Protocol、PIS/ICF、Portal 提過，屬於對參加者嘅回饋／誘因，IRB 會敏感。公開版移除，源碼／研究版保留。順帶修正一個孤立資產漏洞：`img/cert`（院徽 + 水墨背景，原為證書用）喺 v113 拆走證書入口後已冇任何 dist 檔案引用，但一直冇喺 build 腳本刪走，屬於死資產洩漏。
- `index.html`：插花「留念」DOM（`keep = mk('keepsake', ...)` 兩個 `setAttribute`）同全部留念邏輯（`bindKeepsake/drawKeepsake/ksDateStr/ksRedraw/ksDataURL/ksDownload` 等，原 `flowersFinish()` 改名 `startFlowersKeepsake()`）分別包喺 `PUBLIC_BUILD_REMOVE_START/END: participation keepsake DOM` 同 `...flow` 標記入面。新增 `flowersFinishApi` facade（同 v112 `movementRecordingApi`做法一致）：`typeof startFlowersKeepsake === 'function'` 有就行留念流程，冇（即公開版）就直接 `playApplause()+speakCantonese(...)+endGame()`；`flowersFinish()` 呼叫點完全冇變。`advDom = {...}` 加 `keep:(typeof keep!=='undefined'?keep:null)`；重開活動時 `advDom.keep.classList.remove('show')` 改為 `if(advDom.keep) ...` 防止公開版 null 崩潰。另外 3 處使用者可見文案（`flowersPanel()` 嘅 `metric`、`rewardSmall` 嘅 `progressLabel`）改用同一 `typeof startFlowersKeepsake` 判斷，公開版唔再提及「留念/寫名」；2 句純程式註解（活動說明、段落標題）改用「研究版完成畫面」措辭，避免「留念」二字殘留喺公開版原始碼。
- `scripts/build-dist.sh`：`cp -R img` 後加 `rm -rf "$DIST/img/cert"`（孤立資產，v113 已冇檔案引用）；forbidden-string guard 新增 `bindKeepsake|drawKeepsake|ksPreview|ksName|ksSig|ksDownload|ksDataURL|ksRedraw|ksDateStr|留念`（刻意唔包 `startFlowersKeepsake` 本身，因為 facade 嘅 `typeof` 判斷要留喺公開版，同 v112 `movementRecordingApi`/`startMovementRecording` 做法一致）；新增硬性排除 guard：`dist/public/img/cert` 存在就 fail。
- `service-worker.js` / `manifest.webmanifest` / `LEVEL_APP_BUILD` / perf overlay 標籤：`v113-20260912-public-no-certificate` → `v114-20260914-public-no-keepsake`。
- Tests：新增 `tests/v114-public-no-keepsake.test.mjs`（5：source DOM/flow 標記存在、facade 降級行為、build 腳本刪 img/cert 並 fail-closed（且刻意不含 `startFlowersKeepsake`）、dist 檢查——`{skip:!hasDist}`——冇留念識別字、冇 img/cert、offline-assets.js 冇 img/cert 條目、facade 同 flowersFinishApi.run() 仍喺 minified bundle 出現、service-worker.js 含 v114 marker）。8 個既有 marker 一致性測試（`v82/v76/shoulder-flexion-levels/v102/language-switch/tracking-regression/adaptive-progression/v83`）同步 bump 版本字串期望值。
- Markers `v114-20260914-public-no-keepsake` ×3（index `LEVEL_APP_BUILD`、SW `CACHE_VERSION`、manifest `start_url`）+ 8 marker tests、`/perf v114 {2}/`、HUD `perf v114`。
- Validation：四組測試 590 個（113+171+135+171）587 pass / 3 skip / 0 fail；`tools/checkjs.sh` 11 OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 199 files（`img/cert` 唔再出貨，較 v113 少 2 個檔案）；`rg -c "__qa" dist/public/index.html` → 0；`tests/v114-public-no-keepsake.test.mjs` dist 子測試喺重建後轉為 pass。Playwright QA（筆電 1413×653 先，跟住 iPad 直向 820×1180／橫向 1180×820，公開版）：主畫面 → Level 5 → 插花活動設定畫面 三個尺寸各三張截圖，零 page error，`.keepsake` DOM 元素數 = 0，全頁文字冇「留念」二字 — `ych_rehab_qa_artifacts/v114/v114-qa-contact-sheet.png`。
- Residual notes：`flowers.name`/`flowers.sigStrokes` 喺公開版永遠係初始空值（唯一會寫入嘅 `bindKeepsake()` 已被拆走），`drawVaseScene`/QA-hooks 嘅相關讀取原本已喺各自嘅 `if(o.name){...}` guard 或獨立 `PUBLIC_BUILD_REMOVE` 區塊入面，冇再改動。`.keepsake` CSS 規則喺公開版保持死碼（源碼／研究版仍要用，唔含任何 PII，唔影響安全）。

## 2026-09-15 v114b 清走插花活動介紹文字殘留嘅「留念」措辭 (IT 稽核 / therapist request)
- 獨立稽核（部門 IT 對正式網站做 bypass-cache 全面檢查，涵蓋 service-worker 版本、DOM/function 缺席、img/cert 404、網絡請求、localStorage）確認 v114 嘅 keepsake 移除已生效，但揪出一處遺留文案：`ADV_RULES.flowers`（活動規則卡／語音介紹用嘅資料物件，第三句 `lines[2]`、`tail`、`tts`）仍寫住「完成後可以寫名、簽名，下載作品」/ 語音版「完成之後可以寫上名字，下載作品」，會令對照原始碼嘅人誤會功能未真正移除。
- 追查確認：`ADV_RULES[state.theme]` 喺 `updateRulesForActivity()` 淨係讀 `r.lines[0]`（第一句），全檔案冇任何地方讀 `lines[1]`、`lines[2]`、`.tail`、`.tts`（`grep` 確認冇 `.join`/`.forEach`/解構用法）——呢組文字對所有 build（公開版／源碼／研究版）都係死碼，從未實際顯示或讀出，純粹係原始碼裡面嘅殘留字串。因為喺兩個 build 都係死碼，直接改字（唔使好似 `flowersPanel()` metric 咁做 `typeof startFlowersKeepsake` 判斷）對源碼／研究版嘅實際行為冇任何影響。
- 改動（`index.html` ADV_RULES.flowers，3 句）：
  - `lines[2]`：「完成後可以寫名、簽名，下載作品」→「完成後按「完成作品」結束」
  - `tail`：「此活動不計分，慢慢享受創作。名字只保留在此頁，不會儲存。」→「此活動不計分，慢慢享受創作。」（一併刪走講緊已冇嘅名字欄位嗰句）
  - `tts`：「...完成之後可以寫上名字，下載作品。」→「...完成之後按完成作品結束。」
- 版本標記：`v114-20260914-public-no-keepsake` → `v114-20260914-public-no-keepsake-b`（index `LEVEL_APP_BUILD`、service-worker `CACHE_VERSION`、manifest `start_url` 三處同步；perf overlay 沿用 `perf v114`，因為冇升級大版本號）。9 個涉及呢個版本字串嘅測試（`v83/adaptive-progression/language-switch/v102/shoulder-flexion-levels/v114-public-no-keepsake/tracking-regression/v76/v82`）同步 sed bump 到 `-b`（部分用寬鬆 regex 本身已容忍新字串，但為咗一致性同避免未來假陰性，全部一致更新）。
- Validation：四組測試 590 個（113+171+135+171）587 pass / 3 skip / 0 fail（首次跑 group 3 因 dist 未 rebuild 有 1 個 dist-gated 子測試預期性 fail，rebuild 後重跑 `tests/v114-public-no-keepsake.test.mjs` 5/5 同全組 135/135 皆過）；`tools/checkjs.sh` 11 OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 199 files（同 v114 一致，純文字改動冇影響檔案數）；`rg -c "__qa" dist/public/index.html` → 0；dist 內三個版本標記／`留念`／`寫名、簽名`／`名字只保留在此頁` 全部確認正確（前者 3 處存在，後三者 0 個殘留）；Playwright 三個尺寸（筆電 1413×653、iPad 橫向 1180×820、iPad 直向 820×1180）載入公開版首頁，零 page error（`console.error` 同 `pageerror` 皆空）——因涉及文字本身係死碼，冇可達 UI 路徑可截圖顯示呢組文字，故 QA 重點放喺「頁面正常載入、冇 JS 錯誤」而非畫面文字截圖；`ych_rehab_qa_artifacts/v114b/v114b-qa-contact-sheet.png`（首頁三尺寸存底）。
- Residual notes：`ADV_RULES` 入面其他主題（`cooking`/`mahjong`/`cards`/`laundry`）嘅 `lines[1]`/`tail`/`tts` 同樣係死碼（同一個讀取模式，只用 `lines[0]`），呢次冇一併清理，維持原文，因為稽核只針對插花一句；如日後同類稽核再揪出其他主題嘅殘留描述文字，可用同一手法直接改字（不涉及功能判斷）。

## 2026-11-20 v137 — Level 3／4 膊頭屈曲：動畫完結唔再強制返起點、比最高點低 10° 即開始新一下、公開版冇度數
- 治療師床邊回報（v136 後）：病人抬手超過目標度數，遊戲都冇反應；要將手完全放返落去（「返到 0°」）再抬先玩到，重新偵測太耐，病人覺得係自己做得唔好。病人坐輪椅，手放大髀起步，大車輪令手冇得垂喺身側。
- 成因（Node 模擬重現）：每一下獎勵動畫完結時 `finishShoulderRewardCycle()` 叫 `setTarget()`，強制控制器返「等起點」（`await-start`）；如果病人當時已抬緊第二下（手喺半空），之後抬幾高都唔計，直至放到目標 45% 以下（例如 60° 目標要 ≤27°）並停穩；加上放低時嘅平滑濾波 `patientDownSmoothAlpha=0.16` 較慢，低幀率下約 1 秒先「見到」手放低咗。
- 新規則（只限公開版 `patientAssist`／`!research.active`；研究模式一字不改）：
  1. 動畫完結時公開版唔再 reset 控制器（研究模式照舊 `setTarget()`）：病人抬緊嘅一下繼續計，抬到目標即有反應。治療師規則「病人未必下下都放低手（可能想舉耐啲）；如果繼續舉住手（治療師設定嘅度數或以上）就繼續／再拿多次分」：新 `completeHeldRepetition()`，動畫完結時手仍喺目標之上等緊放低，就即刻計埋呢一下，之後手仍喺目標之上就即時再計下一下（每次動畫完結得一分，不斷舉住就不斷有分）。
  2. 治療師規則「只要比啱啱舉高個下嗰個點低 10° 就得喇」：`patientRearmDropDeg = 10`，控制器記住每下嘅最高估算角度（`cyclePeakDeg`／`startPeakDeg`），估算角度比最高點低 10° 就完成一下並即刻進入 `outward`，唔使返起點、唔使停穩；如果嗰刻手仍然喺目標之上，新一下即時計。
  3. `patientDownSmoothAlpha` 0.16 → 0.25（由 90° 回落至 <9° 約 8 幀，之前約 14 幀）。
  4. 公開版唔顯示度數：提示改為「抬高」／「慢慢放低」／「放低啲再抬高」；校準列「現在／目標」讀數隱藏（`.level4-live-readouts[hidden]`）；畫面頂「目標 xx°」字樣（德華公園及預設場景）只喺研究模式畫。治療師決定：「其實唔使計，亦都唔使顯示，因為橫掂都唔準確」。輪椅病人手放大髀起步：校準嗰刻嘅姿勢就係 0°，度數係由休息位計起抬咗幾多，唔另外計算。
- 驗證：`tests/v137-shoulder-rearm-drop10.test.mjs`（控制器模擬：半空時冇 reset 繼續計、過目標即計、跌 4° 唔計／跌 14° 即計、舉住手每次動畫完結計一下、研究模式門檻不變、index 接線、提示冇度數、標記）；Playwright 公開版 Level 4 保齡球（筆電／直向）及 Level 3 德華公園（iPad）：舉住手兩次動畫完結各計一分 → 跌 14° 再計 → 再抬到 110° 即有反應 → 放返大髀再計；超市故事＋保持 2 秒模式舉住手亦每次動畫完結計一步；DOM 內冇任何「xx°」字串。全套 Node 測試通過；dist `__qa` 0、research/pilot 0。
- 標記 `v137-20261120-shoulder-rearm-drop10`、`perf v137`；QA 對照表 `ych_rehab_qa_artifacts/v137/v137-qa-contact-sheet.png`；`security-reviews/v137-security-review.md`。

## 2026-11-20 v136 — Level 6 衣夾遊戲「到位即準備」（放鬆少少都算）＋超市收銀員改為男性
- 治療師床邊回報（v135 後）：「夾夾嗰啲遊戲時都叫我張開手，明明我已經將開咗手……可唔可以將嗰個門檻再校低啲，一去到要夾嗰個位就當張開手，有個橙色浮標出現返？」原因：真衣夾只容許手指張返少少，手形往往去唔到校準嘅「分開」位（`isSeparated`），所以 `handOpenPrep` 一直係 false、語音照講「張開手」、件衫冇橙圈。
- 新規則（只限公開版 Level 6 抓握式遊戲、未拎住嘢：`level6ArriveArmEnabled()` = `!research.active && isLevel6() && isGraspStyleMode() && (level6AutoPlaceEnabled() || isLevel6RealToolTask()) && !level6AnyItemHeld()`）：手停喺件衫／花／牌上面滿 `LEVEL6_ARRIVE_ARM_MS = 700` ms，而且手當時「唔係夾實中」（`!isGrasping`），就自動當已張開——`armed=true`、橙圈出現、語音講「夾住」；之後夾實一下就夾起。真正張開手照舊即刻準備（`arriveArmed=false`）。
- 安全規則保留：手一直揸實停喺物件上面永遠唔會自動夾起（v78「靜止握拳唔算抓取」不變）；放落花樽／放牌區之後手仍揸實，唔會再抓返已放好嘅花（`best.placed` 排除）；計時只喺真正碰住物件先行，離開後 700 ms 接觸寬限期內唔會準備（`directContact`）；放手規則、筷子、煮飯、Level 5、研究模式一字不改。
- 實作：共用 `level6ArriveArmPoll(ctl, best, now, canArm)` 畀 `picker`（啤牌／麻雀）同 `carrier`（插花）；兩者新增 `arriveId/arriveStart/arriveArmed` 欄位，拎起／重設時清零，`arriveArmed && !isGrasping` 時唔開始計夾實；晾衫（foods 引擎 `updateGraspLogic`）新增 `basicArriveId/basicArriveStart/basicArriveArmed`，到位先 `basicGraspArmed=true`，語音 `openForPickup` 亦計埋到位準備；foods 繪圖迴圈為已準備嘅衫畫橙色光環 `rgba(224,123,57,0.30)`（半徑 1.25×）。`__qa.level6ToolState()` 新增 `picker` 同 `arriveArmed` 欄位。
- 收銀員：`img/shop_cashier_bg.jpg` 換成 AI 生成嘅男收銀員（同一構圖、白色背景、1280×720），純換圖，故事流程／偵測不變。
- 新測試 `tests/v136-arrival-arms-pickup.test.mjs`（原始碼接線＋Playwright：衣夾半開 .33/.36 停 0.4 秒未準備、0.9 秒準備、夾實即夾起；夾實未夠時間唔夾起；一直夾實停 1.5 秒唔會自動夾起；分開手照舊即刻準備；插花／啤牌揸實停喺花樽同下一件上面都唔會自動拎起）；v129 測試接受新重設欄位。Markers：`v136-20261120-cashier-arrive-arm`、`perf v136`。安全審閱 `security-reviews/v136-security-review.md`。QA 對照表 `ych_rehab_qa_artifacts/v136/v136-qa-contact-sheet.png`。

## 2026-11-19 v135 — Level 6 煮蛋炒飯：校準頁「見到手就可以開始」，放鬆／揸實兩格改為可選
- 治療師：「difficult to pass the tracking」。原因：校準頁要病人揸住握力器做出 ≥0.02 嘅放鬆／揸實範圍、放鬆累積 750 ms、揸實累積 450 ms 先開到「開始遊戲」；但自 v132 起計數係相對病人自己放鬆位，根本唔靠呢個門檻。
- 新規則（只限公開版握力器任務，`digiflexCalibOptional()` = `!research.active && isLevel6DigiflexTask()`）：`c.ready = detectedDone && ((openDone && closedDone) || digiflexCalibOptional())`——「偵測」打咗剔（見到手 0.8 秒）就可以按「開始遊戲」。兩格改為「放鬆揸住握力器（可選）」「揸實握力器（可選）」，做齊咗先會用自己嘅範圍（`personalGraspEnter/Exit`）。提示改為「患手揸住握力器，成隻手入鏡。「偵測」打咗剔就可以按「開始遊戲」。想更貼合自己手力，可以先放鬆、揸實幾次（可選）。」
- 未校準就開始時，`cookDigiflexDetect` 用預設範圍 `DIGIFLEX_DEFAULT_GAP = 0.16` → 升幅 0.04（之前預設 enter 0.56／exit 0.50 會變成 0.06）。已校準嘅計法不變；v132 偵測規則不變。衣夾／筷子／研究模式校準門檻全部照舊。
- 新測試 `tests/v135-digiflex-calibration-optional.test.mjs`（原始碼接線＋Playwright：煮飯任務 optional=true 同文案、衣夾任務仍係完整門檻；未校準開始 rise=0.04、慢揸 .20→.40 計到一下）；v131 測試改為新文案；新 QA 鈎 `__qa.cook.calibProbe()`。Markers：`v135-20261119-digiflex-calib-optional`、`perf v135`。安全審閱 `security-reviews/v135-security-review.md`。校準頁截圖 `ych_rehab_qa_artifacts/v135/calib-{laptop,portrait}.png`。

## 2026-11-19 v134 — Level 6 煮蛋炒飯：去星盆洗蔥，水龍頭出水
- 治療師：「also should go to sink to wash the veggies right? there should be water coming out from the water tap」。純畫面修正，握力器偵測（v132 規則）不變。
- 新切圖 `img/cook_sink.png`（900×530，AI 生成不銹鋼單盆星盆＋鵝頸水龍頭，透明底，以廚房背景做光線／角度參考）作 `imgCookSink`；出水口／盆底位置用圖片比例常數 `COOK_SINK_SPOUT = {u:0.423, v:0.228}`、`COOK_SINK_BASIN_V = 0.72`、`COOK_SINK_ASPECT = 530/900`。
- 「洗蔥」步驟：星盆放喺枱面，盆底貼住「已揸」牌上方（`sinkBottom = countY − 12`），闊度 = min(畫面 40%（直向 62%），上面留三成畫面畀題目牌)；橫向略向左 12% 避開畫面正中嘅獎勵圈，直向置中。`drawCookTapWater()` 成個步驟畫住流緊嘅水柱（藍色半透明＋白色水芯＋每 600 ms 向下流嘅水紋＋盆底水點同漣漪）；青蔥喺水柱正下面、盆入面，每揸一下向下搓一下再返上嚟，`drawCookTapSplash()` 喺蔥上面畫水花；洗乾淨閃光照舊每下多兩粒。
- 直向鏡頭：之前所有步驟都將背景移去煤氣爐，星盆會同爐頭重疊；而家只有爐頭七步（`stoveView`）先移去爐，其他步驟（抓飯／打蛋／拌蛋／洗蔥／切蔥）背景置中——似超市故事咁「行去星盆、再行去爐頭」。橫向因為成幅背景都入鏡，不受影響。
- 新測試 `tests/v134-sink-wash.test.mjs`（原始碼接線＋筆電／直向 Playwright：第 4 步係 wash、揸一下計一下、12 步走完無錯誤）；v133 測試改為核對新嘅 `anchor` 寫法。Markers：`v134-20261119-sink-wash`、`perf v134`。安全審閱 `security-reviews/v134-security-review.md`。QA 對照表 `ych_rehab_qa_artifacts/v134/v134-qa-contact-sheet.png`。

## 2026-11-19 v133 — Level 6 煮蛋炒飯畫面：鑊放喺煤氣爐上、火清楚見到、飯（冇碟）上碟
- 治療師回報 v132 畫面：「no fire, and the wok should be on top of gas stove, also the rice should be placed on the plate (not putting the whole rice and plate on top of the big plate!!)」。純畫面修正，握力器偵測（v132 規則）一字不改——治療師明言唔想再收緊，怕病人氣餒。
- 鑊位：背景廚房圖 `img/cook_kitchen_bg.jpg` 嘅爐架／爐掣位置用圖片比例常數 `COOK_BG_BURNER = {u:0.156, v:0.660}`、`COOK_BG_KNOB = {u:0.125, v:0.722}` 記低；背景繪製時記錄 `bgRect`，水平錨點 `ox = max(cw − dw, min(0, cw×0.36 − u×dw))`，直向（iPad 直向）會向左移令煤氣爐入鏡。鑊身中心 `panCX = burnerX`，鑊底邊 `panBottom = burnerY + 0.05×wokS`，圖片中心 `wokY = panBottom − 0.32×wokS`，`wokS = min(0.28×bgRect.w, 0.6×cw)`；油樽／飯碗／鹽／蔥花、碟、鑊鏟全部相對鑊位擺。
- 火：`drawCookFlames(ctx,cx,cy,w,count,alpha,now,flameH,layer)` 重寫為貝茲曲線火舌（橙／黃／淡黃／藍芯），鑊後面一層 7 條（高 0.30×wokS）＋鑊前面一層 6 條（0.16×wokS）；「開火熱鑊」揸第一下先着火、逐下變大，「熄火」隨進度淡出同時爐掣轉，「上碟」步驟無火。
- 飯：新切圖 `img/cook_rice_only.png`（由 `img/advanced/friedrice.png` 去碟）作 `imgCookRice`，鑊入面同碟上面都用呢張；上碟時飯逐下疊大，鑊入面嘅飯同步減少，鑊鏟由鑊去碟。原本連碟嘅 `friedrice.png` 只保留畀其他模式（Level 5 煮飯、通用煮飯引擎）。
- 新測試 `tests/v133-wok-on-stove.test.mjs`（原始碼接線＋筆電／直向兩個 Playwright 12 步全走無錯誤）。Markers：`v133-20261119-wok-on-stove`、`perf v133`。安全審閱 `security-reviews/v133-security-review.md`。QA 對照表 `ych_rehab_qa_artifacts/v133/v133-qa-contact-sheet.png`。

## 2026-11-19 v132 — Level 6 煮蛋炒飯握力器計數放寬：唔使揸咁耐、唔使放到咁盡＋力度條
- 治療師試用 v131 後回報「too difficult, need to hold too long」。用慢速（1–3 秒）合成揸實重現到三個原因：(1) 放鬆位每幀跟手 3%，病人慢慢揸緊時放鬆位跟住升，要越揸越盡先過線；(2) 「揸實」仲用校準嘅絕對門檻／`isGrasping`，揸住器材嘅放鬆手形本身分數已高時會一直「揸實中」；(3) 放鬆要由峰值回落「峰值−放鬆位」一半，而放鬆位可能係手張開入鏡時嘅低分，病人要放到近乎張開手先計到一下。
- 新規則（`cookDigiflexDetect`）：只用相對規則 `on = sc ≥ baseline + rise`，`rise` = 校準範圍 × 25%（`DIGIFLEX_RELATIVE_RISE`），下限 0.03、上限 0.08（`DIGIFLEX_MAX_RISE`）；放鬆位 = 最近 2.5 秒「未開始揸」幀（低過放鬆位＋四成升幅）嘅最低分數（`DIGIFLEX_BASELINE_WINDOW_MS`），慢慢揸緊時唔會跟上去；半揸位企超過 3 秒（`DIGIFLEX_RESEED_MS`）就重新跟手；放鬆 = 由峰值回落四成升幅（`DIGIFLEX_OFF_FRACTION`），揸住超過 2 秒只需回落兩成（`DIGIFLEX_OFF_FRACTION_LATE`／`DIGIFLEX_LATE_MS`），或者返到放鬆位＋一半升幅；升幅計算上限 2×rise，放鬆位錯咗都唔使放返去咁遠；「揸實」狀態超過 4 秒無放鬆（`DIGIFLEX_STUCK_MS`）當係新放鬆位、唔計一下；中位數 5 幀→3 幀；最短揸實 100→80 ms。
- 畫面：握力器相左邊加「力度條」（`cook.digi.level`），顯示而家比放鬆位升咗幾多，到頂嘅紅線就計一下揸實；揸實中成條橙色，放鬆時回落。
- 合成慢速測試結果（30 fps）：curl .20→.45 慢揸 1.5 秒：0.30 秒入「揸實」（v131 0.46 秒），放鬆後 0.28 秒計一下（v131 0.74 秒）；細力慢揸 .20→.26 都計到（v131 計唔到）；手本身已屈曲揸住器材（.35→.45）放鬆後 0.31 秒計一下（v131 要近乎張開手）。
- 新測試 `tests/v132-digiflex-lenient.test.mjs`（原始碼接線＋四個 Playwright 慢速／細力／屈曲手／揸攰 e2e）；v131 測試更新至新常數。Markers：`v132-20261119-digiflex-lenient`、`perf v132`。安全審閱 `security-reviews/v132-security-review.md`。

## 2026-11-19 v131 — Level 6 煮蛋炒飯改為握力器（Digi-Flex）揸實放鬆計數版：12 步遞增次數＋每揸一下即時動畫＋握力器校準
- 治療師要求：Level 6 煮飯遊戲改為病人揸住 Digi-Flex 握力器，成隻手揸實→放鬆算一下；由抓鬆冷飯開始 12 個步驟全部要揸夠次數先完成（似 Level 3／4 超市情景），每揸一下螢幕即時有該步驟嘅動作動畫（Cooking Mama 式），並用 AI 廚房背景接續超市故事（買完餸返到屋企煮蛋炒飯）。
- 發現：公開版 Level 6 之前屬 gross-tabletop，`usesAdvancedThemeModule('cooking')` 回傳 false，所以 Level 6「煮蛋炒飯」一直行通用「青菜→炒鍋／麵→湯鍋」揀放引擎，並非 12 步煮飯模組。v131 加 `isLevel6DigiflexTask()` 分支，Level 6 煮飯改行 12 步模組（`gameType:'grasp'`）。Level 5 煮飯、研究模式完全不變。
- 次數：`COOK_DIGIFLEX_NEED = [3,4,4,3,5,2,2,3,4,5,1,8]`（合共 44 下），設定頁新增「握力器次數」少（25 下）／中（44 下）／多（69 下）（`COOK_SQUEEZE_AMOUNTS` 0.5／1／1.5，每步最少 1 下）。
- 偵測（寬鬆，病人會冇力）：五幀中位數嘅整手屈曲分數；「揸實」= 達到校準門檻 或 比病人自己放鬆水平升高 35%（`DIGIFLEX_RELATIVE_RISE`，最少 `DIGIFLEX_MIN_RISE` 0.03）；「放鬆」= 由峰值回落一半升幅；少於 `DIGIFLEX_MIN_SQUEEZE_MS` 100 ms 嘅抖動不計；放鬆水平會慢慢跟住病人飄移；轉步驟時未完成嘅一下不會帶落下一步。
- 校準：提示改為「放鬆揸住握力器」／「揸實握力器」，放鬆狀態以揸住器材嘅半屈手形為準（`digiflexCalibRelaxedQualifies`，最少範圍 `DIGIFLEX_CALIB_MIN_RANGE` 0.02）。此任務唔載入姿勢模型。
- 畫面：`cookRenderDigiflex()` — AI 廚房背景 `img/cook_kitchen_bg.jpg`，每步道具（飯碗／蛋／蔥／砧板菜刀／炒鍋火焰／油樽／鹽／鍋鏟 `img/cook_spatula.png`／碟）每揸一下郁動 520 ms；左上「第 N 步／12：…」、中下「已揸 X / N 下」、12 粒進度點、右下握力器圖 `img/cook_digiflex_relax.png` ＋「揸實 ✊／放鬆 🖐／請將手入鏡」標籤（公開版病人模式狀態列本身係空，故標籤畫喺 canvas）。開場橫額及語音「買完餸返到屋企，而家煮蛋炒飯」。
- 免責說明不變：網頁不識別實體工具，亦不量度握力或捏力（`ADV_RULES.cooking_digiflex` tail）。
- QA：`__qa.cook.squeeze/step/totals/debug`、`qaToolHandResults('digiflex')` 合成整手屈曲幀；新測試 `tests/v131-digiflex-cooking.test.mjs`（原始碼接線、總數 25／44／69、Playwright e2e：三下升一步、細力度揸實都計、60 ms 抖動不計、少設定、設定卡只喺 Level 6 煮飯顯示）。
- Markers：`v131-20261119-digiflex-cooking`、`perf v131`。QA 對照表 `ych_rehab_qa_artifacts/v131/v131-qa-contact-sheet.png`。安全審閱 `security-reviews/v131-security-review.md`。

## 2026-11-19 v130 — Level 6 插花／啤牌／麻雀：放低後鬆手即可再準備（40% 範圍、0.3 秒）＋「先張開手」提示＋捏／放鬆兩款手形

- Therapist（19 Nov，v129 之後）：「Level 6: 放完啲花之後，紅圈隔好耐先出現返」。追問後補充：「可能個遊戲偵測唔到我其實隻手返返去原位嘅時候已經打開咗隻手」、病人喺插花／啤牌／麻雀都係攞住真衣夾玩，「就算放開手都唔會真係放好多個幅度」；另外要求「三隻手指🤏應該當病人真係撳夾嘅時候先顯示，放鬆手嘅時候應該係手掌」。
- 分析：自動放低（v129）之後隻手仍然係捏住狀態；赤手捏合要張開到校準範圍 70%（exit 門檻）先會算「張開」，揸住衣夾嘅放鬆幅度去唔到；提示又寫住「揸實」，病人以為自己揸緊。紅圈（`carrier.pct` 弧）要 `handOpenPrep` 先會出現，所以「隔好耐」。
- 改動（只限公開版 Level 6 插花／啤牌／麻雀 `level6BareReopenEnabled()` = `level6AutoPlaceEnabled() && !level6AnyItemHeld()`；研究模式、Level 5、煮蛋炒飯、筷子、晾衫玩法不變）：
  - 新增「空手放鬆再準備」規則：手上冇物件時，捏合比例 ≥ 校準範圍 40%（`PUBLIC_BARE_IDLE_REOPEN_RANGE` 0.40，`computePinchState` 回傳 `idleReopenMark`）持續 `PUBLIC_BARE_REOPEN_PREP_MS` 300 ms → 當作已張開（`pinch.isPinching=false`），之後經原有 60 ms 穩定器、100 ms 武裝就見到紅圈。持物時嘅放低規則不變（停住自動放低 或 張開到 70%），所以攞住物件放鬆少少唔會跌。再夾起照舊要捏落到 40% 線以下再穩定 80 ms。`resetToolPinchAdapt()` 一併清零 `bareUnpinchedSinceMs`。
  - 提示：放低後／游標喺物件上但手仍捏住而未武裝 → 「先張開手」（原本「揸實」）；語音 contact 階段改講「張開手」（`publicPatientVoicePhrase('reopen')`，只限 autoPlace 任務）。
  - 游標圖：新增 `img/level6_open_right.png`／`level6_open_left.png`（191×150，放鬆手掌，風格跟捏合圖），`drawPublicLevel6ClosedPinchCursor` 只喺 `isGrasping` 時用捏合圖，否則用放鬆手掌圖（`level6PinchHandGeometry(x,y,open)` anchorY .447／.505）。所有公開版 Level 6 任務（包括晾衫、筷子）都係換圖而已，判定邏輯不變。
- Tests：新增 `tests/v130-bare-reopen-after-place.test.mjs`（4）：原始碼接線；插花／啤牌 e2e（放低後仍捏住→提示「先張開手」；鬆到 50% 一秒仍算捏住；鬆到 55% 130 ms 未夠；600 ms → `isGrasping` false、`handOpenPrep` true、提示「揸實拿起」；再捏可拿起下一件）；持物放鬆 1.5 s 唔會跌，清楚張開照舊放低。更新 v128／v76 regex、v78 游標資產（捏 191×133 ＋ 放鬆 191×150）。
- Markers `v130-20261119-bare-reopen-after-place` ×3、`perf v130`、12 個 marker 測試 sed bump。
- Validation：四組 **664** 個測試 0 fail（127+206+193+138）；`tools/checkjs.sh` OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 212 files（多兩張放鬆手掌圖）；`__qa` 0；dist 無 research／pilot。Playwright 三個 viewport 插花五步（捏→自動放低仍捏住→返花盤「先張開手」→鬆手放鬆手形＋紅圈→再捏）＋ 啤牌五步 ＋ 晾衫放鬆／撳夾手形，0 page error — `ych_rehab_qa_artifacts/v130/v130-qa-contact-sheet.png`。
- Residual：40%／300 ms 係第一個估計；如果病人放鬆手後仍然見唔到紅圈，調低 `PUBLIC_BARE_IDLE_REOPEN_RANGE`；如果無意中「再準備」太易，調高或加長 `PUBLIC_BARE_REOPEN_PREP_MS`。放鬆手後要多等約 0.1 秒武裝先可以再捏（e2e 觀察）。

## 2026-11-19 v129 — Level 6 晾衫／插花／啤牌／麻雀：到目標停住自動掛上／放下（放鬆手指亦得）

- Therapist（19 Nov，v128 之後）：病人夾住衣夾拿起件衫、舉到衣架之後，唔知道要「放手」，成件衫掛喺衣架上面唔落。提議：到咗衣架自動掛上。追問「放鬆手指仲要唔要都算？」→「兩樣都得」。再確認「same for the level 6 mahjong, poker card, and flower pot game」。
- 設計（公開版 Level 6 捏／揸任務；研究模式、Level 5、煮蛋炒飯、筷子 dwell 不變；分類模式規則不變）：
  - 晾衫 `laundryAutoHangEnabled()` = `!research.active && isLaundryRackGame()`。持物時游標入到衣架有效範圍 `laundryAutoHangOver()`（基本一架：橫向喺架內、游標要高過衣架中線——因為放落判定盒有 padding，件衫喺衫籃已經「掂到」架腳；着燈／分類二至四架：入到自己個架嘅格，上方多 0.5×衫半徑容忍）停滿 `LAUNDRY_AUTO_HANG_MS` 400 ms → `releasing` 為真，再過原有 `DROP_DWELL_MS` 220 ms 先真正掛上，約 0.6 秒。放鬆衣夾（絕對／相對路徑）照舊可以掛上，邊樣先到就邊樣。離開衣架範圍或者放低／夾起即重置計時。下一件仍要 `handOpenPrep` 先可以夾起。
  - 插花（carrier 模組）／啤牌、麻雀（picker 模組）`level6AutoPlaceEnabled()` = `!research.active && isLevel6() && isGraspStyleMode() && !isLevel6RealToolTask() && theme ∈ {flowers,cards,mahjong}`。物件中心入到花盤／收牌區／放牌區（`heldItemTouchesZone(…, -r)` / `pointInsideZone(cursor)`）停滿 `LEVEL6_AUTO_PLACE_MS` 400 ms → 當作放低事件（同張開手放低走同一條路，計分、錯牌、和牌慶祝都一樣）。張開三指照舊放到。
  - 提示：晾衫 揸住→「舉高去衣架」、入到衣架→「對準衣架，自動掛上」；插花／啤牌／麻雀 揸住→「移到目標停住」，牌／花旁邊小牌「已拿住 · 移到放牌區／花盤，停住自動放低」（小牌闊度上限 250→360）；語音「停住」取代「張開手」；`LEVEL6_TASKS` hint／actionCue 同步。
- Tests：新增 `tests/v129-laundry-auto-hang.test.mjs`（8）：原始碼接線 ×2；Playwright 晾衫整頁流程（衫籃揸住 1.5 s 唔掛、掂到架腳唔掛、入架短暫 0.2 s 唔掛、停 0.6 s 掛上 `correctCount` 1、再夾起要先鬆開）；衣架放鬆手指仍可掛上；插花／啤牌／麻雀 `setLevel6ToolFrame` 停住自動放下（麻雀和牌慶祝後再夾略過）；Level 5 插花停住 1.5 s 唔會自動放下。更新：v119／v128 e2e 手勢路徑改喺架腳下半位置、v78 語音「停住」、v76 regex、v77 計數 2→4、level67-interactions 多等兩幀。
- Markers `v129-20261119-laundry-auto-hang` ×3、`perf v129`、15 個 marker 測試 sed bump。
- Validation：四組 **660** 個測試 0 fail（125+208+189+138，3 skip）；`tools/checkjs.sh` OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 210 files；`__qa` 0；dist 無 research／pilot。Playwright 三個 viewport（筆電 1413×653、iPad 橫向、直向）晾衫四步 ＋ 插花／啤牌／麻雀四步截圖 0 page error — `ych_rehab_qa_artifacts/v129/v129-qa-contact-sheet.png`。
- Residual：400 ms 停住 ＋ 220 ms 確認係第一個估計；如果病人路過衣架時「誤掛」或者停住太耐先掛，調 `LAUNDRY_AUTO_HANG_MS`／`LEVEL6_AUTO_PLACE_MS`。煮蛋炒飯未加自動放下（治療師未提）。

## 2026-11-19 v128 — 晾衫衣夾「相對放手」：同今次揸住嘅最細指距比較 (therapist bedside report)

- Therapist（19 Nov，v119 之後再試真衣夾）：「still fail to release the clip」、「There is delay in release hand」— Level 6 晾衫放鬆手之後件衫遲遲唔落，或者完全唔落。校準有揸住衣夾做。
- 核對：正式網站 v127 嘅確有 v119 放手邏輯（常數 .35／.47／.25、`releasing = !isGrasping`），所以唔係舊版問題。
- 分析：v108／v110／v115／v119 四次都係同「校準姿勢」比較絕對門檻。校準時隻手放喺胸前正對鏡頭；玩嘅時候手舉高到衣架、手掌轉角度，鏡頭見到嘅拇指—指尖距離會縮短（foreshortening），放鬆咗嘅數值可以仲低過校準「揸實」，35% 門檻永遠過唔到；數值喺門檻附近徘徊時，180 ms 確認窗口不斷重置，就係「有 delay」。真衣夾鬆開同揸實指尖只差約 1–1.5 cm，數值本身好細。
- 改動（只限公開版衣夾任務 `publicPegReleaseRelaxationEnabled()`；研究模式、Level 5、筷子 dwell、其他任務不變）：
  - 新增「相對放手」路徑：`pegRelativeSample`（`computeToolPinchState` 內每幀記錄 近指／遠指／合併，5 幀中位數平滑）、`pegRelativeHoldTrack`（夾起後記住今次揸住嘅最細平滑指距作基線，隨手部移動而下降）、`pegRelativeReleaseOpen`（基線之上 ≥ 校準範圍 30%，下限 0.010，近指、遠指、合併三者都要過；揸住未夠 300 ms 唔計）。持物 `releasing = !isGrasping || pegRelativeOpen`，之後照舊要 `DROP_DWELL_MS` 220 ms 先真正放低。
  - 絕對路徑（35% 放手點、decisive digit、合併閘）全部保留；下一次夾起仍要 `handOpenPrep`（47% 再武裝或鬆開 400 ms），所以放低後同一個放鬆姿勢唔會即刻再夾起。兩隻手指都要郁，單一漂移 landmark 放唔到；靜止姿勢嘅差值係 0，永遠唔會放。
  - 基線喺夾起（`heldItem = nearest`）同每次放低後重置；`resetToolPinchAdapt()` 連歷史一齊清零。
  - `?perf=1` HUD 新增一行 `衣夾 相對 基線 近／遠／合併 相對放手 開／-`，治療師床邊可以即場睇。
- Tests：新增 `tests/v128-peg-relative-release.test.mjs`（6）：原始碼接線；差值 30%／下限 0.010；床邊缺陷重現（衣架處縮短：揸實 0.20／0.23，放鬆 0.27／0.30 仍低過絕對門檻 0.32／0.35 → 相對路徑放手）；輕鬆 20%／單指漂移／三個靜止姿勢各 5 秒都唔放；300 ms 最短揸住、中位數濾走單幀尖峰、重置語意；Playwright 晾衫整頁流程（接近→揸實夾起→衣架縮短揸實 1.5 s→鬆 15% 1 s 仍揸住→放鬆 1 s 落架 `correctCount` 1→同姿勢返衫上唔再夾）零 page error。`v119` `releasing` regex 更新。
- Markers `v128-20261119-peg-relative-release` ×3、`perf v128`、15 個 marker 測試 sed bump。
- Validation：四組 **652** 個測試 0 fail（125+203+198+126，3 skip）；`tools/checkjs.sh` OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 210 files；`__qa` 0；dist 無 research／pilot；dist 內有 `.3` 常數同 `pegRelativeOpen`。Playwright `?perf=1` 三個 viewport 五步截圖（基線 0.260 → 0.200，放鬆 0.27 → 衫上架）— `ych_rehab_qa_artifacts/v128/v128-qa-contact-sheet.png`。
- Residual：如果床邊仍然放唔到，下一步用 `?perf=1` 影低 近指／遠指／合併／基線 四個數值再調 30%；後備「停喺衣架 3 秒提示、5 秒自動放低」暫未加（治療師未揀）。

## 2026-11-19 v127 — 收銀員白色背景、枱面貨品放大、讀卡器有支架

- Therapist（19 Nov 朝早，睇完 v126）：(1) 「啲物件喺收銀員嗰度太細」；(2) 「收銀員背景太雜亂，可以變成白色背景」。
- 枱面貨品：`cs = min(itemSize, counterW / max(3, 件數+1))`（之前 `itemSize×0.6`），即同貨架一樣大，貨多先逐漸縮細；枱面加闊 `counterW` 橫向 0.36→0.50cw、直向 0.56→0.74cw，`counterX` 左移少少，環保袋 `bagCounterX` 0.82／0.86cw，讀卡器 `readerX` 0.93／0.88cw、`readerY` 0.64／0.54ch。中單六件喺筆電約 118px（之前 82px）。
- 收銀員圖 `img/shop_cashier_bg.jpg` 換成純白背景版（同一個收銀員、同一個枱，用 AI 由原圖改背景，再用 PIL 抹走圖入面嘅讀卡器免同畫出嚟嗰個重疊，1280×720、94 kB）。`drawShopBgCover(...,fitHeight)` 新參數：橫向畫面按高度縮放、左右補白，並由圖入面枱面頂（82.6% 高度）起畫灰色枱面橫跨成個畫面，收銀員成個人見晒唔會被裁；直向照 cover。讀卡器加支架（柱＋底座企喺枱面）。
- 無改動：劇本、rep 數、角度控制器、貨架場景、屋企場景；Level 5／6、研究模式不變。
- Tests：新增 `tests/v127-cashier-bigger-items-white-bg.test.mjs`（4）。Markers `v127-20261119-cashier-white-bigger` ×3、`perf v127`、15 個 marker 測試 sed bump。
- Validation：四組 **646** 個測試 0 fail（125+203+192+126）；`tools/checkjs.sh` OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 210 files；`__qa` 0；dist `index.html` 無 research／pilot。Playwright 三個 viewport 行晒中單 22 次抬手 → 自動「訓練完成」，零頁面錯誤，對照表 `ych_rehab_qa_artifacts/v127/v127-qa-contact-sheet.png`。

## 2026-11-19 v126 — 超市貨架似真超市（生果一堆／樽裝一排）＋ 真手掌標記 ＋ 預設中單

- Therapist（19 Nov 凌晨，睇完 v125 預覽）三個要求：(1) 預設購物單長度改做中單（4 樣）；(2) 「超市係咁嘅咩？」—— 貨架唔似真超市，應該真係喺蘋果嗰堆度攞一個；(3) 「手就真係整手掌」—— 抬手標記唔要橙色「手」字圓圈，要真手掌。
- 預設：`state.shopListSize:'medium'`、`shopListSizeKey()` 後備 `'medium'`、`buildShopList` 後備 4；`shopStory.listSize` 初值 medium。短／長單照舊可揀（13／28 次）。
- 貨架陳列 `shopShelfLayout(g,itemId,remaining)`：`unit==='個'` 嘅生果（蘋果、橙）砌成一堆放喺木箱（`drawShopCrate`），底四中三頂二最多 9 個，永遠有 5 個陪襯，要攞嗰個係堆頂；其他貨（豉油、牛奶、雞蛋、米、廁紙、菜心）一排企喺架上（3 件陪襯＋剩餘件數），攞最前嗰件。飛行動畫由攞嗰格起飛，大小同堆入面一樣（`targetSlot.s`），飛緊嗰件已由 `remaining` 扣走，所以堆／排只會少一件。舊「一塊木板三個蘋果」陳列移除。
- 手掌標記：新 `img/shop_hand.png`（AI 生成、手背向鏡頭、指尖向上、淺青袖口，218×360 透明底）；`drawShopArmMarker` 畫衫袖色臂線＋手掌圖（高度 `max(80, itemSize×1.15)`），圖未載入先用圓圈後備；唔再有「手」字。收銀／屋企場景同一個標記。
- 無改動：角度控制器、達標、獎勵週期、劇本步驟同 rep 數；Level 5／6、研究模式不變。
- Tests：新增 `tests/v126-supermarket-shelf-hand.test.mjs`（5：預設中單、生果堆 7/6/5 件＋重疊＋堆頂、一排 4/3 件、aisle 用 layout／起飛點、手掌圖無「手」字）；v125 測試預設改 medium。Markers `v126-20261119-shelf-heap-hand` ×3、`perf v126`、15 個 marker 測試 sed bump。
- Validation：四組 **642** 個測試 0 fail（125+203+188+126）；`tools/checkjs.sh` OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 210 files（`shop_hand.png` 入 `offline-assets.js`）；`__qa` 0；dist `index.html` 無 research／pilot。Playwright 三個 viewport 行晒中單 22 次抬手 → 自動「訓練完成」，零頁面錯誤，對照表 `ych_rehab_qa_artifacts/v126/v126-qa-contact-sheet.png`。

## 2026-11-18 v125 — Level 3/4 新主題「去超市買餸」故事（抬臂一次＝做一個動作）＋返屋企放雪櫃／廚櫃

- Therapist（18 Nov 晚）：Level 3/4 想加一個超市買餸嘅故事遊戲 —— 行入超市 → 睇購物單 → 抬手攞購物車 → 去貨架攞蘋果（要 2 個就抬 2 次）→ 再睇購物單 → 行去豉油嗰邊高架攞豉油 → … 買齊 → 推車去收銀 → 逐件由車攞出放上收銀枱 → 八達通拍卡 → 遞環保袋畀收銀員 → 收銀員入袋 → 接返環保袋 → 離開 → 返屋企逐件放上廚櫃／入雪櫃（「基本上舉到手就已經可以放到啱嘅位置」，唔使揀）；購物單「可以多啲物件」。
- 實作（只係 Level 3/4 肩前屈嘅視覺層，角度控制器／達標／獎勵週期邏輯不變）：`THEMES.supermarket`（去超市買餸）、`THEME_ORDER` 加 `supermarket`，`themeAvailableForLevel` 只限 Level 3/4，`availableThemeOrder` 排喺籃球之後。`SHOP_ITEMS`（蘋果／橙／豉油／牛奶／菜心／雞蛋／米／魚／廁紙，各有 `cold` 旗標決定入雪櫃定上廚櫃）、`SHOP_LIST_POOL` 頭 N 樣組成購物單，蘋果同橙各 2 個。`buildShopSteps(list)` 生成劇本：`scene` 步驟（入口、睇單、行去貨架、推車去收銀、收銀員入袋、返屋企、完成）自動播放；`rep` 步驟（攞車、攞貨、由車攞出、拍卡、遞袋、接袋、放好）每個要抬臂達標一次。`startSupermarketAction()` 喺達標 award 位先行（`shopStory.rewardMs` = 飛行動畫 850 ms ＋ 450 ms ＋ 跟住過場嘅時間），`shoulderRewardDurationMs()` 用佢做獎勵週期長度，所以過場期間唔會多計一次。最後一步 `done` 直接 `endGame()` → 「訓練完成」。`setupTargets` 超市時 `targets=[]`（同保齡球／籃球／茶樓一樣），食物 draw loop 跳過。
- 購物單長度（治療師設定，主畫面新 bar `data-shop-list`）：`SHOP_LIST_SIZES = {short:2, medium:4, long:6}`，按鈕顯示「約 N 次抬手」—— 短單 13 次、中單 22 次、長單 28 次（`shopRepCount`）。預設短單；`__qa.startGame({shopListSize})`。
- 畫面：三張 AI 生成背景（`img/shop_aisle_bg.jpg`／`shop_cashier_bg.jpg`／`shop_home_bg.jpg`，1280×720）＋ 購物車、橙、豉油、八達通（通用藍綠卡，冇商標）、環保袋、米、廁紙 PNG；蘋果／牛奶／菜心／魚／雞蛋重用現有圖。`shopGeometry()` 避開 DOM HUD（頂 94 css px、左邊「現在／目標」面板 x 22–240／y 118–257 css px）：橫向橫額喺 y=104 css 居中並收窄到面板之間，直向橫額放喺面板下面（y=262 css）；長句自動縮字（`drawShopBanner`）。收銀枱貨品喺枱面（橫向 0.74ch），環保袋枱面右邊，讀卡器最右；屋企廚櫃左上／雪櫃右邊，標籤喺橫額下面。橙色「手」臂標記＋虛線指向目標，抬手時黃色光暈。每步廣東話 `speakCantonese` 讀一次。
- 無改動：Level 5 玩法、Level 6 筷子 `gameType:'dwell'`、`numHands:2`、信心值 0.20/0.18/0.18、`runningMode:'VIDEO'`、`PUBLIC_GAME_WORK_INTERVAL_MS`、`PUBLIC_CANVAS_MAX_EDGE`；研究模式路徑（`isSupermarketTheme()` 要 `isShoulderFlexionLevel()`，研究模式冇呢個主題）。
- Tests：新增 `tests/v125-supermarket-story.test.mjs`（10：list sizes 2/4/6、rep 數 13/22/28、劇本次序、收銀動作次序、放雪櫃／上櫃文字、主題只限 Level 3/4、冇通用目標、award 先開故事再開獎勵、draw 層唔寫角度狀態、設定 bar、`__qa`、十張新圖存在）。更新 v73／v83／tracking-regression（主題清單）、v73／v74（`setupTargets` 分支 regex、award 位 regex）。Markers `v125-20261118-supermarket-story` ×3、`perf v125`、15 個 marker 測試 sed bump。
- Validation：四組 **637** 個測試 0 fail（123+202+196+116）；`tools/checkjs.sh` OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 209 files（10 張新圖入 `offline-assets.js`）；`__qa` 0；dist `index.html` 無 research／pilot。Playwright `/tmp/shopqa.js` 三個 viewport（筆電 1413×653、iPad 1180×820、直向 1024×1366）用 `__qa.shopStory` 行晒短單 13 次抬手 → 自動「訓練完成」，零頁面錯誤，對照表 `ych_rehab_qa_artifacts/v125/v125-qa-contact-sheet.png`。
- 待治療師確認：① 三個長度嘅抬手次數（13／22／28）啱唔啱；② 病人抬手時屈手踭 —— 控制器只量膊頭→手踭上臂向量，屈手踭唔影響計數；如想加「伸直手踭」提示要另外做。

## 2026-11-18 v124 — 晾衫架難度階梯（一架 → 着燈兩架 → 着燈四架 → 分類兩架 → 分類四架）

- Therapist（18 Nov 晚）：確認「內衣襪」命名；再要求難度可以逐級加 —— 先全部放落一個架，再升級到左右兩個架（各佔半邊畫面），再四個架。
- 晾衫難度由三級改為五級 `LAUNDRY_DIFFICULTY_KEYS = ['basic','zones2','zones','sort2','sort']`（`LAUNDRY_DIFFICULTY_LABELS`：基本：一架／進階一：着燈兩架／進階二：着燈四架／進階三：分類兩架／進階四：分類四架）。`laundryDifficultyMode()` 將 zones2→zones、sort2→sort（遊戲規則同 v123 一樣），`laundryRackCount()` 回傳 1／2／4，舊 `'complex'` 仍然當 `'zones'`。只影響公開版 `isLaundryRackGame()`，研究模式不變。
- 兩架幾何：`laundryFourRackTargets` 改名 `laundryMultiRackTargets(cw,ch,portrait,count)`，count=2 時一行左右兩架；`LAUNDRY_RACK_RAIL_FRAC` 新增 `landscape2:0.62`（兩架時架畫高啲），`LAUNDRY_TWO_RACK_SLOTS` 五個掛位，掛起嘅衫 maxW 由 0.21 改 0.14（兩架時）免同標籤重疊。筆電 1413×653 每架約 650×234；iPad 1180×820 約 543×196；直向 1024×1366 約 471×170（直向同四架一樣 62% 橫桿，所以同高）。
- 分類兩架 `LAUNDRY_SORT_RACKS_2`：「上身」（恤衫、底衫）／「下身」（牛仔褲、半截裙、孖煙通、襪）；錯架提示同 v123 一樣用 `laundrySortRacks()[want].label`。
- 着燈模式 `laundryPickLitRack()` 會跳過已滿嘅架（兩架各三個位、四架各兩個位），仍然盡量唔連續同一個架。設定卡五個按鈕（短標題＋`<small>進階一：…</small>`），`renderLaundryDifficultySettings` 用 key／label 表；`__qa.startGame` 接受五個 key。
- Tests：`tests/v123-laundry-four-racks-flowers-cards.test.mjs` 加兩架幾何／上身下身／階梯次序（16）；`tests/v71-laundry-order.test.mjs` 加兩架階梯、着燈跳過滿架（26）；v81 改用新 key 函數＋zones2／sort2 按鈕。Markers `v124-20261118-laundry-rack-ladder` ×3、`perf v124`、15 個 marker 測試 sed bump。
- Validation：四組 **627** 個測試 0 fail（123+202+186+116）；`tools/checkjs.sh` OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 199 files；`__qa` 0；dist `index.html` 無 research／pilot。Playwright 9 張截圖零頁面錯誤，兩架／四架着燈模式連掛六件後清架（`/tmp/v124chk.js`），對照表 `ych_rehab_qa_artifacts/v124/v124-qa-contact-sheet.png`。
- 待治療師確認：階梯次序係 着燈兩架 → 着燈四架 → 分類兩架 → 分類四架；如想分類兩架排喺着燈四架之前，只需改 `LAUNDRY_DIFFICULTY_KEYS` 同設定卡按鈕次序。

## 2026-11-18 v123 — 晾衫四架（選擇性注意）／插花放大／L6 麻雀啤牌同 L5 介面／碟上點心放大

- Therapist（18 Nov 晚）四個要求：(1) Level 6 晾衫「較複雜」唔難，應該似雪櫃「着燈六格」咁練選擇性注意——四個架（切走架腳，架可以大啲）、指令叫病人夾去閃燈嗰個架；另一版本每個架一類衫。(2) 插花啲花要大啲，長者容易抓。(3) Level 6 麻雀／啤牌要同 Level 5 同一個遊戲介面。(4) Level 6 點心放上碟之後太細，長者睇唔到。
- 晾衫（只影響公開版 `isLaundryRackGame()`，研究模式不變）：「較複雜」改為兩個進階模式 —— `zones` 着燈四架：上方 2×2 四個架（只畫 `img/laundry_rack.png` 頂部橫桿，橫向切 44%／直向 62%），每張單一件衫，隨機一個架閃黃燈＋燈膽（`Math.sin(now/175)` 同雪櫃一樣）＋架上淡影，廣東話「請將X夾到閃燈嗰個晾衫架。」，連續唔會同一個架；`sort` 分類四架：架上標籤「上衣／褲／裙／內衣襪」（`LAUNDRY_SORT_RACKS`：恤衫→上衣；牛仔褲→褲；半截裙→裙；底衫＋孖煙通＋襪→內衣襪）。夾錯架 → 紅框 1.6 秒＋語音提示（1.5 秒冷卻），**唔扣分唔計錯**（`laundryRackRejectedWithoutPenalty()`，兩條 drop 路徑新增 `drop_laundry_rack_reject` 分支，同雪櫃一樣），衫返籃再試。兩個模式四架合共六件 → 拍手「好叻呀！晾好晒喇！」→ 1.8 秒後清架「又有新衫要晾喇！」。舊設定 `'complex'` 自動當 `'zones'`。幾何：`laundryFourRackTargets(cw,ch,portrait)`，筆電 1413×653 每架約 566×145。基本模式不變。
- 插花：新 `flowersPaletteLayout(cw,ch,portrait,patientLarge)`。病人版（`isPatientVisualCueMode()`）橫向一行 8 格上限 180px（筆電約 161px；iPad 1180×820 放唔落 8 格 ≥150px 就改 6 格約 177px，只顯示頭 6 款），直向改兩行各 4 格（約 147px）；左邊留 165px 畀時間掣。研究／Level 3–4 版面不變（`gap*0.94`）。
- L6 麻雀／啤牌：`LEVEL6_SHARED_LEVEL5_THEMES = ['flowers','cards','mahjong']`，`usesAdvancedThemeModule()` 喺 Level 6 都行 Level 5 模組（手牌→患側放牌區；指定花色→患側收牌區），只係手勢仍然係 Level 6 三指捏。舊「紅心牌堆／黑桃牌堆」雙堆引擎只留畀研究模式（`drawLevel6CardsChip` 先檢查模組）。Level 6 picker 模組改為每次成功夾起計 `grabCount`（同 L6 插花一致），Level 5 照舊計放置。`__qa.level67Layout()` 新增 cards／mahjong 分支，`level6ToolState().advancedPlaced`。
- 點心：`DIMSUM_PLATE_ITEM_R_FRAC` 0.135 → **0.21**，`DIMSUM_PLATE_SLOTS` 重排十個位，碟上點心大約 1.55 倍。
- Tests：新增 `tests/v123-laundry-four-racks-flowers-cards.test.mjs`（14）；更新 v71（四架語意：單件單、着燈架、錯架無罰、六件清架、分類）、v72（reject 分支 regex）、v76（花材 layout 函數）、v81（zones/sort 按鈕）、v101（L6 啤牌文字）、tracking-regression、level67-interactions（cards／mahjong 用 `advancedPlaced`）。Markers `v123-20261118-laundry-four-racks` ×3、`perf v123`、12 個 marker 測試 sed bump。
- Validation：四組 **623** 個測試 0 fail（123+202+182+116，3 skip）；`tools/checkjs.sh` OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 199 files；`__qa` 0；dist `index.html` 無 research／pilot。Playwright 17 張截圖零頁面錯誤，對照表 `ych_rehab_qa_artifacts/v123/v123-qa-contact-sheet.png`。
- 待治療師確認嘅兩個假設：① 「較複雜」直接被取代（唔保留做第四個選項）；② 第四個分類架叫「內衣襪」（底衫＋孖煙通＋襪），而唔係只有內衣。

## 2026-11-18 v122 — 校準頁清晰窗口放大（見到拇指／食指／中指）

- Therapist（18 Nov 晚，Comet／Mac）：校準頁個清晰窗口（遮面模式下唯一清晰嘅部分）得一粒指尖咁細，想放大到見到頭三隻手指同衣夾。截圖入面手部模型將 21 點擠入咗一粒指尖（手太近、手腕出鏡、手喺面前面），窗口＝21 點外框＋餘裕，所以細到只見一隻手指。
- 改動（只係 `drawPrivacySharpWindow` 兩個常數，校準／遊戲邏輯不變）：`PRIVACY_WINDOW_PAD` 0.28 → **0.50**（外框每邊加 50% 餘裕）、`PRIVACY_WINDOW_MIN` 0.18 → **0.45**（最小邊長＝畫布短邊 45%）。以截圖尺寸 845×632 計：細簇 21 點嘅窗口由 113×113 → 285×285 px；正常大小嘅手（佔畫面 30%）窗口闊度約 ×1.35。遮面仍然係全畫面模糊，只係窗口大咗；如果手放喺面前面，窗口會露出面部一部分 — 床邊指引：手唔好放喺面前。
- `__qa.privacySharpWindow(points)` 改為回傳窗口矩形（`{x0,y0,w,h,canvasW,canvasH}`）方便測試；dist 一樣冇 `__qa`。
- Tests：新增 `tests/v122-privacy-window-larger.test.mjs`（3：版本標記、常數＋幾何公式、Playwright 用 canvas captureStream 餵 `calibVideo`，細簇 21 點 → 窗口 ≥ 45% 短邊，正常手窗口更大）。Markers `v122-20261118-privacy-window` ×3、`perf v122`、11 個 marker 測試 sed bump。
- Validation：四組 609 個測試 0 fail（123+199+171+116，3 skip）；`tools/checkjs.sh` OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 199 files；`__qa` 0；Playwright dist 假鏡頭 L6 衣夾 筆電：`perf v122`、重新校準掣、遮面、零錯誤。前後對照（用治療師截圖計）：`ych_rehab_qa_artifacts/v122/v122-privacy-window-before-after.png`。

## 2026-11-18 v121 — 校準頁「重新校準」掣 ＋ live v115–v120 改動 backport 返原始碼

- Therapist（18 Nov）：示範畀病人睇嘅時候，追蹤器成日鎖咗治療師自己隻手／手指做校準；之前要「← 設定」再返入校準頁先可以重做。新增 `#btnRecalibrate`（「重新校準」，`data-testid="button-recalibrate"`，放喺「開始遊戲」正下方），留喺校準頁即時重做：`recalibrateFromCalibrationScreen()` → `resetNormalCalibration()`（研究模式則 `resetResearchCalibration()`）、`resetToolPinchAdapt()`、`resetHandAdmissionAndLock()`（清除 v99 手部鎖定，等患手可以重新被認入）、重設手勢穩定器／綠點 EMA／`calibDetectedOnce`、`calibEnteredAt=now`（10 秒「直接開始」後備重新計時）、`resetCalibStall()`、「開始遊戲」disabled、狀態「已重設 · 請患手再次入鏡」、`updateCalibrationCopy()`。鏡頭唔會重開。
- **Backport**：live v115–v120 嘅 dist 層面改動（`/tmp/live/d.diff` 47 hunks ＋ v119 live patch ＋ v120）而家全部喺原始碼 `index.html`：
  - v115 衣夾：`PUBLIC_PEG_UNPINCHED_PREP_MS = 400`、`pegUnpinchedSinceMs`／`pegUnpinchedSustained`（只限 `!research.active`）加入 `isOpenPrep`，`resetToolPinchAdapt()` 清零。v119 嘅 `releasing = !isGrasping` 不變（400 ms 路徑只影響 open-prep）。
  - v116：進階主題 `d.keep &&`／`advDom.keep &&` null guard；公開版遊戲中鏡頭停頓 watchdog（`PUBLIC_CAMERA_STALL_PLAY_MS 4000`／`REACQUIRE 9000`／`RETRY_GAP 6000`，`resetPublicCameraStall()` 喺 `initGame`，只喺 `!research.active && !state.qaMode` 行）；手部偵測連續失敗 `HAND_DETECT_FAIL_RESET_STREAK = 20` → `recoverHandLandmarker()`（第二次起強制 CPU delegate `handDelegateRuntimeOverride`）。
  - v117：`startCamera(videoElId, opts)` 支援 `{forceReacquire, timeoutMs}`，`cameraReacquireCount`／`CAMERA_REACQUIRE_MAX = 8`，`hadStream` 邏輯（從未有 stream 先會拒絕第二次請求），冇 frame 時當 PlaybackError；`ensureGameCameraPlayback` 等 3.5 秒冇 frame 就 force-reacquire 一次；校準鏡頭停頓 watchdog（`CALIB_STALL_REACQUIRE_MS 2500`、最多 2 次）＋ `calibNotDetectedText()` 顯示偵測唔到原因 ＋ 10 秒後 `#btnCalibForceStart`「校準未完成？直接開始 ▶」；`beginGameFromCalibration()` 抽出；`startSelectedGame` 失敗時 `resetCalibrationView()`；筷子提示「患手揸住筷子入鏡（手背向鏡頭）；見綠點即可按「開始遊戲」。」。
  - v118/v120 遮面：`privacyFaceHide:true`、`PRIVACY_MODE_STORAGE_KEY='nivr.privacyMode.v118'`、`faceHideEnabled()`／`loadPrivacyMode()`（公開版強制開）／`savePrivacyMode()`、`applyPrivacyBlurMode()` toggle `.game-stage.face-hide` 並隱藏 `#btnPrivacyBlur`（`hidden`＋`display:none`）；校準 loop 遮面時唔載入 segmenter、唔畫 person layer，清晰窗只用手肘／手腕（唔用膊頭）；兩個 `gameVideo` drawImage 位置 `ctx.filter='blur(14px)'`；CSS `.game-stage.face-hide video#gameVideo{filter:blur(18px) saturate(.85)}`。
- 保留不變：Level 5 玩法、Level 6 筷子 `gameType:'dwell'`、`numHands:2`、信心值 0.20/0.18/0.18、`runningMode:'VIDEO'`、`PUBLIC_GAME_WORK_INTERVAL_MS=1000/30`、`PUBLIC_CANVAS_MAX_EDGE=1600`；研究模式路徑唔受影響。
- Markers `v121-20261118-recalibrate` ×3（`LEVEL_APP_BUILD`、SW `CACHE_VERSION`、manifest `start_url`）、`perf v121`；9 個 marker 測試 sed bump。
- Tests：新增 `tests/v121-recalibrate-face-hide-always.test.mjs`（10：版本標記、重新校準掣原始碼合約、v117 鏡頭重取／停頓 watchdog／直接開始、v116 手部偵測恢復、公開鏡頭 watchdog、v115 400 ms、v118/v120 遮面；Playwright：設定 personal tool calibration 後按掣 → `personalToolPinch=null`、「開始遊戲」disabled、狀態「已重設 · 請患手再次入鏡」、直接開始掣隱藏；遮面預設開、`#btnPrivacyBlur` 唔顯示、`.game-stage.face-hide`）。更新 7 個舊測試嘅原始碼 regex 去配合 backport 後嘅寫法（`tracking-regression`／`v77` isOpenPrep；`v99` `waitForLiveCameraFrame(videoEl, waitMs)`、清晰窗、toggle label 「遮面：開（只見手）」；`v100` segmenter 條件及 label；`camera-session-reuse` `!options.forceReacquire`／`hadStream`；`level4-camera-startup` `startCamera(videoElId, opts)`）。
- Validation：四組測試 604 個（118+191+188+109）601 pass / 3 skip / 0 fail；`tools/checkjs.sh` OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 199 files；`rg -c "__qa" dist/public/index.html` → 0。**dist 對照 live v120**：`diff dist/public/index.html /tmp/v120/index.html` 嘅差異只係 minifier inline／排列、新增嘅重新校準掣同 listener、版本標記 — 冇邏輯差異；SW／manifest 只差版本字串。即係由今次起 **原始碼 build 出嚟嘅 dist 可以直接部署**，唔再需要喺 live bundle 上逐點修補。Playwright（dist，假鏡頭；筆電 1413×653、iPad 直向 1024×1366、iPad 橫向 1366×1024）：L6 衣夾／L5 雪櫃／L3 保齡球 校準頁見到「重新校準」、`#btnPrivacyBlur` 唔顯示、`.game-stage.face-hide` 開、按「重新校準」後「開始遊戲」disabled 及直接開始掣隱藏、遊戲開局 `#gameVideo` filter `blur(18px) saturate(0.85)`、`perf v121`、零 console／page error — `ych_rehab_qa_artifacts/v121/v121-qa-contact-sheet.png`。
- 已知殘留：`dist/public/localization.js` 第 20–21 行註解仍有 "PILOT_TEXT research dictionary" 字眼（v114 起已經喺 live，今次冇郁）；下次清理。

## 2026-11-18 v120 — face-hide privacy mode always on (live-site-only patch, source backport pending)

- Bedside report (鄧姑娘, 18 Nov, HP ProBook / Edge): with the default 「背景模糊：開」 the therapist's face is still sharp on the calibration screen — only the background is blurred. Decision: no privacy choice for the patient; the v118 face-hide mode (whole frame blurred, only the tracked hand window sharp) is now always on.
- Changes applied to the deployed v119 bundle (dorothy-tang.github.io, built from the live v118 dist which already carries the v118 face-hide feature):
  - `state.privacyFaceHide` default `false → true`; `loadPrivacyMode()` ignores the saved `nivr.privacyMode.v118` value and always sets blur + face-hide.
  - `#btnPrivacyBlur` hidden (`hidden` + inline `display:none`, also forced in `applyPrivacyBlurMode()` because `.btn-secondary` display rules override `[hidden]`).
  - `LEVEL_APP_BUILD = "v120-20261118-face-hide-always"`, SW `CACHE_VERSION = "fthue-rehab-v120-20261118-face-hide-always"`, manifest `start_url`, perf label `perf v120`.
- Smoke test (Playwright, fake camera, local server of the patched bundle): Level 6 衣夾晾衫, Level 3 保齡球, Level 5 雪櫃收納 — calibration page shows `.game-stage.face-hide` with `#gameVideo` filter `blur(18px) saturate(0.85)`, toggle not visible, saved mode `off` ignored, games start, 0 console errors. Live QA for v119 earlier the same day: all 26 public games start with 0 JS errors.
- Source gap: the v115–v118 live features (peg 400 ms unpinched prep, null-keepsake draw fix + watchdog, camera recovery, face-hide) are still not in this repo, so v120 cannot be expressed here yet. TODO: backport `/tmp/live/d.diff` (v114b dist → v118 dist, 264 lines) into `index.html`, then port the v120 face-hide default + hidden toggle, with tests.

## 2026-11-18 v119 晾衫衣夾：放鬆手放唔低件衫（放手門檻 →35%，放低改跟 pinch 釋放） (therapist bedside report)
- **版本／部署現況（重要）**：正式公開網站係 `https://dorothy-tang.github.io/`（repo `Dorothy-Tang/Dorothy-Tang.github.io`，main 分支直接放 dist 檔）。另一個對話喺 2026-11-06 → 11-13 直接喺 **dist 層面**修補並部署咗 v115（衣夾放手 50%→40%、再武裝 62%→50%、拎起 36%、hysteresis 6%、decisive-other 22%、adaptive floor 20%、新增「鬆開 400 ms 即當 open-prep」`PUBLIC_PEG_UNPINCHED_PREP_MS`）、v116（修正 v114 公開版 Level 5/6 進階遊戲因 keepsake element null 而畫唔到；鏡頭／手部追蹤 watchdog 自動恢復）、v117（校準鏡頭停頓重取、dwell 模式偵測到手即可開始、顯示偵測唔到原因、10 秒後「直接開始」後備）、v118（「遮面」私隱模式，記住設定 `nivr.privacyMode.v118`）。**呢四個版本嘅改動未有 backport 返呢個原始碼 repo**（原始碼仍係 v114b 基礎），所以 `./scripts/build-dist.sh` 出嚟嘅 dist 唔可以直接部署，否則會倒退 v115–v118。今次 v119 嘅做法：原始碼 repo 照改＋測試（下文），而**部署用嘅三個檔案係以 live v118 dist 為基礎逐點修補**（`/tmp/v119/`：常數、pair floor、`releasing` 三元式、三個版本標記、perf 標籤），改動同原始碼一一對應。待辦：將 live v115–v118 嘅 264 行 dist 差異 backport 返原始碼（`diff dist(v114b) live(v118)` 47 個 hunk）。
- Therapist（18 Nov 床邊）：用真衣夾玩公開版 Level 6 晾衫，患手已經「明顯放鬆」（手指仍放喺衣夾上但冇再夾住），件衫應該落喺衣架，但遊戲一直當佢揸住。校準係揸住衣夾做嘅（揸實／鬆開兩個姿勢）。
- 追查（兩個原因疊加；以 live v118 計）：
  1. 公開版放手要兩隻手指都重開到校準範圍嘅 **40%**（live v115；原始碼 v108/v110 係 50%），再武裝 50%／62%。疲勞嘅偏癱手放鬆靠喺已張開嘅衣夾上，往往只去到校準範圍嘅 30–45%。
  2. **更關鍵（原始碼 v114b 嘅結構問題）**：持物更新入面 `releasing = isLevel6ToolGestureTask() ? handOpenPrep : ...`，而工具任務嘅 `handOpenPrep = !pinchHeld && pinch.valid && pinch.isSeparated`，`isSeparated` 要兩指都 ≥ `nearOpen/farOpen`（即 **再武裝** 門檻）。所以就算 pinch 狀態已經釋放咗（`isGrasping=false`），件衫仍然黐住游標，要去到再武裝點先會真正放低。live v115 用「鬆開 400 ms → open-prep」間接繞過咗呢個問題（放低要多等 0.4 秒），但每指 40% 門檻仍然偏高。
- 改動（只限公開版衣夾任務 `publicPegReleaseRelaxationEnabled()`；研究模式／其他任務不變；Level 5 冇改；筷子 `gameType:'dwell'` 不變）：
  - `PUBLIC_PEG_RELEASE_RATIO` →**0.35**（原始碼 0.50／live 0.40）、`PUBLIC_PEG_REARM_RATIO` →**0.47**（0.62／0.50）、`PUBLIC_PEG_ENTER_RATIO` →**0.25**（0.40／0.36）、`PUBLIC_PEG_HYSTERESIS_RATIO` 0.10（live 0.06 → 還原 0.10；閘 = 25%+10% = 35%，同每指放手點一致）；`PUBLIC_PEG_DECISIVE_OTHER_RATIO` 0.30→**0.22**、`PUBLIC_PEG_ADAPT_FLOOR_RATIO` 0.25→**0.20**（跟 live v115 對齊）；`publicPegNearFloor` 嘅 0.62 literal 改為跟 `PUBLIC_PEG_REARM_RATIO`（公開版 0.47；研究版仍 0.62）。closed < release < re-arm 排序、pair floor、hysteresis 保留，靜止姿勢永遠唔會同時「揸實」又「重開」。真衣夾有硬止點，揸實時手指就係校準嘅揸實基線，所以拎起降到 25% 唔影響拎起。
  - 持物 `releasing`：公開版衣夾改為 `!isGrasping`（即經 `stabiliseDetectedGesture` 穩定後嘅 pinch 釋放 + 合併閘），唔再等 `handOpenPrep`／400 ms；`openPrep`（下一次拎起前要見到正面張開 ≥47%）維持用 `handOpenPrep`，所以放低之後同一個放鬆姿勢唔會即刻再夾起。live 嘅 `PUBLIC_PEG_UNPINCHED_PREP_MS` 400 ms 路徑喺部署檔保留（而家只影響 open-prep，唔再係放低嘅先決條件）。
- Tests：新增 `tests/v119-peg-release-relaxed-hand.test.mjs`（6）：常數／`releasing`／`openPrep` 原始碼斷言＋三個版本標記；同一套 v108/v110 合成手校準（near 0.25／far 0.28，範圍 0.20）用 **v110 門檻** 重現 40% 放鬆仍然 held；用 v115 門檻（enter 0.31、gate 0.33、nearExit 0.32、farExit 0.35、nearOpen 0.344、farOpen 0.374）：揸實拎起、20% 輕鬆仍持、40% 放鬆釋放、放鬆姿勢唔會再武裝；靜止掃描 0.20–0.70 × 5 個 spread × prev true/false 零 flip；研究模式／非衣夾任務唔受影響；Playwright 整頁流程（approach→squeeze→carry 20% 2 秒→relax 40% 1.5 秒→同姿勢返回衫上）：grab 1、`correctCount` 1、放鬆後 `handOpenPrep=false`、冇再 grab、零 page error。`v108`／`v110` 測試常數 regex 更新（0.35／0.47／0.25／0.22／0.20），`v108` pair-floor 個案改為 47% 上限（0.344）及 adaptive floor 20%（far 0.32）；`level67-interactions` `gestureProbe.peg` 不變照過。
- Markers `v119-20261118-peg-release-35` ×3（index `LEVEL_APP_BUILD`、SW `CACHE_VERSION`、manifest `start_url`）+ 9 個 marker 測試 sed bump、`/perf v119 {2}/`、HUD `perf v119`。
- Validation：四組測試 596 個（118+191+178+109）593 pass / 3 skip / 0 fail；`tools/checkjs.sh` 11 OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 199 files；`rg -c "__qa" dist/public/index.html` → 0；dist 內三個標記、`.35/.47/.25` 常數同新 `releasing` 三元式都確認存在。Playwright（筆電 1413×653、iPad 橫向 1180×820、iPad 直向 820×1180，`?perf=1`，合成 v115 校準）：揸實→held（1 transition）、0.29/0.32 攜帶 60 幀保持、0.33/0.36 放鬆 45 幀→released 並 `配對成功 ×1`（1 transition），每個尺寸合共恰好 2 個 transition、零 page error；HUD 顯示 近指 0.330 放手≥0.320 張開≥0.344、遠指 0.360 放手≥0.350 張開≥0.374、合併 0.340 拎起≤0.310 放手閘≥0.330 — `ych_rehab_qa_artifacts/v119/v119-qa-contact-sheet.png`。
- 部署檔（`/tmp/v119/index.html`、`service-worker.js`、`manifest.webmanifest`，以 live v118 為基礎）：9 個 inline script `node --check` OK、SW OK、manifest JSON OK；`__qa` 0；常數 `.35/.47/.22/.2/.25/.1`、pair floor 三元式、`releasing` 三元式、`v119-20261118-peg-release-35` 標記；Playwright 以 route 攔截將 live 網站嘅三個檔案換成 v119 版本，筆電／iPad 橫向／直向首頁載入零 page error（`ych_rehab_qa_artifacts/v119/v119-live-home-*.png`）。
- Residual notes：再武裝仍要 47%；如果床邊見到「放低咗但夾唔起下一件」，下一步係單獨檢討 `PUBLIC_PEG_REARM_RATIO`（唔使再郁放手）。治療師可用 `?perf=1` 即場睇 近指／遠指／合併 三個比率同門檻。

## 2026-11-23 v138 — Level 3／4 麻雀「摸牌食糊」＋啤牌「揭牌睇牌型」（牌局場景）
- 治療師回報：病人已經玩到悶；Level 3／4 嘅拼圖公園、點心、晾衫、啤牌、麻雀「好悶」——舉一下只係一件嘢升上去個格，冇後果、冇懸念、冇終點。治療師同意「五個場景逐個改」，次序：麻雀 → 啤牌 → 晾衫 → 德華公園相簿 → 點心紙。今版做頭兩個。
- 新玩法（只限公開版 `isDealTableTheme()`＝`isShoulderFlexionLevel()&&!research.active&&theme∈{mahjong,cards}`；研究模式照舊用通用目標盤）：
  1. 麻雀：每一鋪預先砌好一手有效嘅食糊牌（四副＋一對眼，每款牌最多四隻；雞糊／平糊／對對糊／混一色／清一色／小三元／大三元按比重出現）。開局枱面已有兩副（6 隻），病人每舉一下「摸一隻牌」，翻開 → 顯示牌名 → 飛入手牌位；摸齊一副有細慶祝（「一副順子！／一副刻子！」），差一隻顯示「聽牌！仲差 1 隻」，第 8 隻「自摸！食糊！」＋番數＋紙碎＋掌聲，然後自動開新一鋪。番數沿用 `mjScoreCombo` 簡化訓練計分（並非官方規則裁判）。
  2. 啤牌：每手五張，預先抽定牌型（一對／兩對／三條／順子／同花／葫蘆／四條／同花順，常見嘅多、罕有嘅少，一定有牌型），每舉一下揭一張（揭牌次序隨機），第五張顯示牌型名同一句解釋，然後開新一手。冇輸贏、冇扣分。
  3. 共通：枱面寫住「第 N 鋪／仲差 X 隻食糊」「已食糊 N 鋪」；完場頁多一行「今次食糊 N 鋪（最大：…）」／「今次揭齊 N 手牌（最好：…）」，只講今次、唔同上次比較。活動卡目標句喺 Level 3／4 改為「每舉一下摸一隻牌，摸齊就食糊」／「每舉一下揭一張牌，五張睇牌型」（Level 5／6 麻雀、啤牌不變）。
  4. 中央大剔號喺牌局場景唔顯示（會遮住啱啱翻開嘅牌面），「叮」聲保留。
- 實作：純視覺／音效獎勵層，同 v73 保齡球、v125 超市一樣掛喺現有獎勵週期：`startShoulderRewardCycle()` → `startDealTableDraw()`；`shoulderRewardDurationMs()` → `dealTableRewardMs()`（普通一隻 2.6 秒下限、食糊約 4.7 秒）；`finishShoulderRewardCycle()` → `finishDealTableDraw()`。只讀 `shoulderFlexionState.progress` 同獎勵週期狀態，冇改控制器、達標判定、計分、v137 規則（舉住手每次動畫完結照計、比最高點低 10° 即開始新一下）。牌面用現有 `mahjong_atlas`／`cards_atlas`，冇新圖檔。所有新畫布文字經 `dealText(zh,en)`，英文版有對應譯名。
- 驗證：`tests/v138-mahjong-cards-deal.test.mjs`（3000 個種子嘅麻雀牌全部係有效 14 隻食糊牌並經 `mjEvaluate` 獨立覆核、4000 個種子嘅啤牌五張不重複並同宣告牌型一致、壞隨機源唔會死循環、牌局層冇寫入控制器／分數、文字有英文、接線同標記）；Playwright 公開流程（筆電 1413×653／iPad 橫向 1180×820／直向 820×1180，中英文）：抬手 → 翻牌 → 入位 → 一副完成 → 聽牌 → 食糊 → 新一鋪 → 完場頁成果行。全套 Node 測試通過；dist `__qa` 0。
- 標記 `v138-20261123-mahjong-cards-deal`、`perf v138`；QA 對照表 `ych_rehab_qa_artifacts/v138/v138-qa-contact-sheet.png`；`security-reviews/v138-security-review.md`。

## 2026-11-24 v139 — Level 3／4「洗衫晾衫」故事（入機 → 洗衫 → 晾衫 → 太陽晒乾 → 收衫 → 摺衫 → 入衣櫃）
- 治療師回報（五個場景逐個改，第三個）：晾衫唔應該只係一件衫升上竹。情景應該係：攞衫逐件放入洗衣機 → 撳掣（舉一下）→ 逐件攞返出嚟 → 逐件晾上竹 → 太陽升起（病人休息睇動畫：濕衫滴水 → 晒乾發光）→ 逐件收落嚟 → 逐件摺衫 → 逐件放入衣櫃。另外指示「全部 Level 3–4 遊戲 setting 跟返超市嗰個」——偵測完全唔郁。
- 新玩法（只限公開版 `isLaundryStoryTheme()`＝`isShoulderFlexionLevel()&&!research.active&&state.theme==='laundry'`）：跟 v125 超市同一個故事引擎做法——`scene` 步驟自動播放（休息），`rep` 步驟要抬臂達標一次。
  1. 劇本 `buildLaundrySteps()`：開場（2.2 秒）→ 入機 ×N → 撳掣 ×1 → 洗衫休息 3.8 秒（滾筒轉、泡泡、「洗好喇！」）→ 攞出 ×N → 去露台 → 晾衫 ×N（虛線空位、衣夾、濕衫滴水）→ 太陽休息 6.2 秒（太陽升起、暖光、水滴漸少、閃光、「晒乾晒！」）→ 收衫 ×N → 入房 → 摺衫 ×N → 入櫃 ×N → 完場（拍手，之後自動完結，同超市一樣）。
  2. 抬手次數＝6N＋1：少 3 件＝19、中 4 件＝25（預設）、多 6 件＝37；設定頁洗衫晾衫卡下面新增「衫量」選擇（`state.laundryLoadSize`）。
  3. 畫面：三個場景（洗衣間／露台／睡房）、底部七步進度條（入機／洗衫／晾衫／晒乾／收衫／摺衫／入櫃）；「放」嘅步驟件衫跟住手沿虛線由衫籃去目標，「攞」嘅步驟手掌標記升向件衫，達標後件衫飛入籃。說話只喺轉新動作嗰陣講一次。輔助棍模式晾衫有一句「用棍將件衫叉上竹」。
  4. 中央大剔號喺呢個場景唔顯示（`showFeedback` 提早 return；「叮」聲保留）。完場頁多一行「洗衫晾衫：今次 N 件衫……全部做齊」或「今次做到「X」呢一步，下次繼續」（只講今次）。Level 3／4 活動卡同成績頁標題改為「洗衫晾衫」（`shoulderTitle`＋`themeShownTitle()`），目標句「洗衫、晾衫、摺衫、入衣櫃，每舉一下做一件」。
- 實作：純視覺／音效獎勵層。`startLaundryStoryAction()` 掛喺超市 `startSupermarketAction()` 同一位置（`startShoulderRewardCycle()` 之前），`shoulderRewardDurationMs()` 用 `laundryStory.rewardMs`（動畫 850 ms＋停頓＋之後嘅過場總長，下限 2.6 秒）。只讀 `shoulderFlexionState.progress`；`shoulder-flexion-controller.js`、達標判定、計分、v137 規則（舉住手繼續計分、比最高點低 10° 再開始）全部冇改，冇任何嘢變嚴格。
- 新圖：`img/laundry_room_bg.jpg`、`laundry_pole_bg.jpg`、`laundry_bedroom_bg.jpg`、`laundry_washer.png`、`laundry_wardrobe.png`、`laundry_basket.png`；衣物沿用現有 `laundry_*.png`。
- 英文：劇本每句有 `en`／`subEn`，`localization.js` 加 22 條（標題、目標、衫量、三個衫量標籤同「約 N 次抬手」、全部步驟句）。
- 驗證：`tests/v139-laundry-story.test.mjs`（14：劇本次序、每件衫每步一次、19／25／37、休息過場、七步進度、掛鈎位置、冇寫入控制器／分數、英文、圖片、標記）；Playwright 公開流程 筆電 1413×653（中 4 件）、iPad 1180×820（英文 3 件）、直向 820×1180（6 件）由開場行到完場頁；全套 Node 測試；`tools/checkjs.sh`、`node --check service-worker.js`、`git diff --check`、`./scripts/build-dist.sh`。
- 標記 `v139-20261124-laundry-story`、`perf v139`；QA 對照表 `ych_rehab_qa_artifacts/v139/v139-qa-contact-sheet.png`；`security-reviews/v139-security-review.md`。
- 治療師睇完第一版對照表嘅跟進（同日，未推送前）：
  1. 「The clothes and washing machine should be larger in size」→ `laundryStoryGeometry` 放大：手上件衫 `gs=m*(portrait?0.28:0.32)`（之前約 0.2）；洗衣機／衣櫃橫向佔畫面高度約 80%（靠右邊），直向約 50–52%；衫籃同籃入面、滾筒入面、竹上面嘅衫一齊放大；摺衫枱放喺衫籃同衣櫃中間。橫向時指示牌改放喺洗衣機／衣櫃左邊（`washBanner`／`roomBanner`），唔再壓住部機；句子太長會喺逗號／冒號位分兩行（`drawLaundryBanner`），晾衫竹同直向嘅兩行版縮到同一行版一樣高，唔會遮住枝竹。
  2. 「同埋係咪應該要顯示返個度數？」→ 佢答「顯示，不過字體細個啲」：公開版 Level 3／4 重新顯示即時「現在／目標」度數，用細字精簡版（`.level4-calib.public-compact`：19px 數字、闊度最多 190px），下面一行細字「相機估算，只供參考」（`#level4ReadoutNote`）。v137 收起度數嘅決定由呢個指示取代；指示句（抬高／慢慢放低）同畫面上嘅目標標籤仍然冇度數。適用於全部 Level 3／4 場景。
  3. 順手補返英文版缺嘅字：HUD「完成次數」→ Lifts done、「自拍」→ Selfie、「白色背景」→ White（之前顯示通用後備句，令直向英文版按鈕排太長，會遮住新嘅度數細牌）。
- 仍然未做：英文版超市「單長度」細字仍然顯示通用後備句（舊問題）。

## 2026-11-25 v140 — Level 6 啤牌／麻雀：手形（浮標）一直顯示
- 治療師回報：「Level 6 啤牌同埋麻雀嘅浮標好耐先出現返，請隨時出現，否則病人會好氣餒，會以為自己冇夾到，其實佢又夾到。」
- 追查：手形只喺鏡頭睇到手嗰陣先畫（`advDrawCursor` 喺 `cursorX<0 || !handDetected` 直接 return）。鏡頭連續 1.5 秒（`PUBLIC_LEVEL56_DETECTION_LOST_GRACE_MS`）睇唔到手之後追蹤重設（`cursorX=-1`），手形消失；但 `picker.heldId` 其實仍然保留（張牌仍然算夾住），只係張牌冇咗手位置所以畫返喺原位——病人睇落就似「冇夾到」。鏡頭幾時再搵返隻手，取決於相機同手部模型（夾住牌時手指互相遮住，較易漏），呢部分冇喺今次改。
- 改動（只限公開版 Level 6 啤牌同麻雀 `level6CursorAlwaysShown()`；純顯示）：
  1. `advDrawCursor`：鏡頭睇到手 → 同以前一樣；睇唔到 → 喺最後見到嘅位置畫淺色手形（夾住 alpha .62／放鬆 .54；睇到時 .84／.72）。夾住嘢就畫捏手形，冇夾嘢畫放鬆手形。
  2. 開局鏡頭未見過手：手形喺畫面中間（`cw*.5, ch*.62`）等，鏡頭一見到手就跳去手嘅位置。
  3. `mjRender`／`cardsRender` 夾住嘅牌、同 `advDrawHeldReleasePrompt`「已拿住」字牌，改用 `level6HeldDrawPoint()`（睇到手＝手位置；睇唔到＝最後位置），唔再彈返原位。
  4. `drawPublicLevel6ClosedPinchCursor(ctx,x,y,alpha,graspingShown=isGrasping)` 加一個參數決定畫邊款手形；`advInit`／`advTeardown` 清走最後位置。
- 冇改：追蹤、1.5 秒寬限、拎起／放低／停住自動放低規則（`picker.update` 喺手唔見時照舊 return null——睇唔到嘅手唔可以拎、移、放）；偵測冇變嚴；Level 5 全部遊戲、Level 6 插花／晾衫衣夾／筷子（`gameType:'dwell'`）／煮蛋炒飯冇改；`numHands:2`、信心值 0.20/0.18/0.18、`runningMode:'VIDEO'`、`PUBLIC_GAME_WORK_INTERVAL_MS=1000/30`、`PUBLIC_CANVAS_MAX_EDGE=1600` 不變。
- QA 狀態 `level6ToolState()` 多咗 `lastSeenCursor`、`heldShownAt`。
- Tests：新增 `tests/v140-cards-mahjong-cursor-stays.test.mjs`（7：原始碼接線；啤牌、麻雀全流程——夾住後手唔見超過寬限，手形同牌留喺最後位置、期間唔會放低、手返嚟先放低計分；冇夾嘢時放鬆手形；開局中間等；插花不變；Level 5 啤牌不變）。`tests/v78-level6-pinch-games.test.mjs` 一條 regex 跟新參數名更新。15 個 marker 測試 sed bump。
- Validation：兩組測試 732 個（297＋435）729 pass／3 skip／0 fail；`tools/checkjs.sh` OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 223 files（內置守門全部通過）；`rg -c "__qa" dist/public/index.html` → 0；dist 載入冇 page error、有 `level6LastSeenCursorPoint`；三個標記 `v140-20261125-cursor-stays`＋`perf v140`。
- QA 對照表 `ych_rehab_qa_artifacts/v140/v140-qa-contact-sheet.png`（Playwright 測試假手：iPad 橫向 1180×820、直向 820×1180、筆電 1413×653；v139 對 v140 前後對照）。未喺真機／真手試過。
- 順手見到、今次冇改：(a) Level 6 插花／晾衫（`carrier`）鏡頭睇唔到手時，夾住嘅花會畫喺畫面左上角——同一類問題，等治療師決定係咪一齊改；(b) Level 6 啤牌英文版橫額同「已拿住」字牌仍然顯示通用後備句（舊問題）；(c) v136「到位即準備」：鏡頭真正跟丟之後，隻手如果已經揸實咁喺牌上面重新出現，可以直接拎起（寬鬆，冇改）。
- 治療師睇完第一版對照表嘅跟進（同日，未推送前）：「顯示得嚟仲要有圈呀！有紅色圈先至係真係準備俾佢夾呀嘛」——紅圈係病人嘅「準備好，可以夾」訊號。
  - 追查：紅圈＝`picker.pct`，以前只喺「張開手喺牌上面」先畫；放鬆手喺牌之間（其實已經 `armed`）冇圈，v136「到位即準備」準備好之後亦冇圈，所以成日見到手冇圈、但一夾又拎到。
  - 改動（只限公開版 Level 6 啤牌／麻雀 `level6QuickReadyEnabled()`）：(1) 鏡頭睇到放鬆手而且已經準備好（`armed`），無論喺牌上面定牌之間都畫滿紅圈；(2)「停喺牌上面自動準備」由 700 ms 改為 300 ms（`level6ArriveArmMs()`／`LEVEL6_QUICK_READY_ARRIVE_MS`），期間紅圈逐漸填滿；(3) 紅圈加粗（7px）並加白邊，喺紅色牌面同麻雀牌上面都睇得清楚。
  - 冇紅圈嘅情況（即係真係未準備好）：鏡頭睇唔到手（淺色手形）、1.5 秒寬限期內、手一直揸實未鬆過、已經夾住牌。一直揸實停喺牌上面仍然唔會自己拎起（v136 規則保留），拎起仍然要「夾」嗰一下。
  - 其他遊戲（插花、晾衫、筷子、煮蛋炒飯、Level 5）嘅圈同 700 ms 不變。
  - Tests：`v140` 測試檔增至 13 個（紅圈喺牌之間／牌上面出現、手唔見即冇圈、揸實冇圈、鬆少少圈返嚟、插花仍然 700 ms）；`v136`、`v78` 各一條原始碼 regex 跟新寫法更新。兩組測試 738 個（297＋441）735 pass／3 skip／0 fail；`tools/checkjs.sh` 11 OK；build 223 files、守門通過、`__qa` 0。QA 對照表已重做（六行：紅圈前後對照、紅圈幾時有／冇、手唔見前後對照、手返嚟／未見過手、筆電／直向、插花不變）。
- 治療師睇完第二版對照表嘅跟進（同日，未推送前）：見到「手一直揸實：冇紅圈（要鬆一鬆）」之後話「係咪都紅圈啦，照俾佢夾，因為可能個病人想夾耐啲唔想鬆手呢？」「佢攰就會鬆手㗎啦，自然。反而要偵測夾到——我哋係鼓勵佢夾，因為夾出力」。
  - 決定：喺呢兩個遊戲，一直揸實唔鬆手嘅病人唔應該被要求「先鬆手」；紅圈跟住隻手出現。
  - 改動（只限公開版 Level 6 啤牌／麻雀 `level6QuickReadyEnabled()`）：
    1. 紅圈：`level6ReadyRingAlways()`——鏡頭睇到手、而且未夾住牌，就一定畫滿紅圈（放鬆、揸實、喺牌上面、牌之間都有；1.5 秒寬限期內都保留）。夾住牌之後紅圈照舊顯示「停住自動放低」進度。鏡頭睇唔到手（淺色手形）先冇圈——嗰陣鏡頭讀唔到手，夾都計唔到。上一輪嘅 `level6ReadyRingPct` 已經刪走。
    2. 揸實停喺牌上面自動拎起：`level6SqueezedPickPoll()`——手係揸實（`isGrasping`）而且直接掂到同一張牌／同一組牌，停定（`isStill`）滿 `LEVEL6_SQUEEZED_PICK_MS = 300` ms 就拎起；手震停唔定嘅，喺同一張牌上面滿 `LEVEL6_SQUEEZED_PICK_SLOW_MS = 900` ms 都拎起。唔使先鬆手。換牌、離開牌、手張開、鏡頭睇唔到手（包括寬限期）都會重新計時。
    3. 揸實手喺牌上面唔再顯示「先張開手」同唔再讀「張開手」，改為「揸實」。
  - 呢個係刻意取代 v136「揸實手停喺下一件物件上面唔會自己拎起」嘅規則，只限呢兩個遊戲；插花、晾衫衣夾、筷子、煮蛋炒飯、Level 5 全部保留舊規則。以前嘅夾法（張開→夾、鬆少少→夾）照舊得，冇任何嘢變嚴。
  - 已知代價：揸實手如果停喺一張唔啱嘅牌上面，會拎起嗰張牌（放入收牌區會計錯）。快速掠過唔會拎起（要停定 0.3 秒）。
  - Tests：`v140` 測試檔 14 個（紅圈：放鬆／揸實、牌上面／牌之間都有，手唔見冇，夾住後冇；揸實停住拎起、掠過 130 ms 唔拎、手唔見唔拎；插花揸實停 1.3 秒仍然唔拎）。`v129`、`v130`、`v136`、`level67-interactions`、`v76` 內啤牌／麻雀嘅舊期望（揸實唔會自己拎起、「先張開手」）改為新規則，插花等保留舊期望；`level67-interactions` 仍然驗證錯手、舊畫面、缺關節點、手別不明喺啤牌／麻雀都拎唔到。兩組測試 739 個（297＋442）736 pass／3 skip／0 fail；`tools/checkjs.sh` 11 OK；`node --check service-worker.js`；`git diff --check` 乾淨；build 223 files、守門通過、`__qa` 0、dist 載入冇 page error。
  - QA 對照表已重做（七行：紅圈前後對照、揸實停住自動拎起前後對照、麻雀＋舊夾法、手唔見前後對照、手返嚟／未見過手、筆電／直向、插花不變）。未喺真機／真手試過。

## 2026-11-25 v141 — 超市／洗衫晾衫／煮蛋炒飯：做完一轉、時間未夠就自動再嚟
- 治療師回報：「cooking、laundry（Level 3 同 4）同 supermarket（Level 3）可唔可以自動重複再玩？設定有時間選項（例如 5 分鐘），但而家病人一做完遊戲就完咗——大部分病人兩分鐘左右就做完一轉。」
- 追查：
  - Level 3／4「去超市買餸」`updateSupermarketStory()`、「洗衫晾衫」`updateLaundryStory()`：完場畫面（3.2 秒）播完就直接 `endGame()`，唔理仲有幾多時間。
  - Level 6「煮蛋炒飯」`cookAdvance()`：第 12 步做完 `cook.done=true`，慶祝畫面閂咗之後 `cookDetect()` 直接 return，病人對住「已完成」畫面乾等到時間完。
  - 其他 Level 3／4 場景（保齡球、籃球、茶樓、麻雀摸牌、啤牌揭牌）本身已經係一直玩到時間完，冇改。
- 改動：
  1. 共用判斷 `storyRoundCanRepeat()`：遊戲進行中、而且剩餘時間 ≥ `STORY_REPEAT_MIN_LEFT_S`（8 秒）先再開新一轉；得返幾秒就同以前一樣喺「全部收好晒」畫面完場。
  2. 超市：`shopStory.rounds`／`repsDone`；最後一件收好（拍手嗰下）計一轉；完場畫面播完 → `restartSupermarketRound()` 由「行入超市」再嚟（購物單長度不變），開場橫額改為「再去超市買餸／第 N 轉」，並讀一句「做得好，再嚟一轉」。
  3. 洗衫晾衫：`laundryStory.rounds`；同一個做法（`restartLaundryRound()`），開場改為「又有一籃污糟衫／第 N 轉 · 逐件放入洗衣機」（有英文）。
  4. 煮蛋炒飯：`cook.rounds`（`reset()` 唔清，開新一局先清）；煮好一碟時如果剩餘時間 ≥ `COOK_REPEAT_MIN_LEFT_S`（15 秒，包埋 6.5 秒慶祝畫面），慶祝畫面寫「稍後自動繼續」，閂咗之後 `cookStartNextRound()` 由第 1 步再煮，開場橫額「再煮多一碟蛋炒飯！／第 N 碟」。握力器嘅放鬆基準（`cook.digi`）照用返之前學到嗰個，只清走未完成嘅一下（同轉步驟一樣），所以偵測同第一碟完全一樣。時間唔夠就同以前一樣停喺完成畫面等時間完。
  5. 成績頁（`dealResultSummary` 嗰一格）：超市「今次完成咗 N 轉…」、煮蛋炒飯「今次煮好 N 碟，第 N+1 碟做到第 X 步」、洗衫晾衫「今次做齊 N 轉…，第 N+1 轉做到「晾衫」呢一步」。未做完第一轉：超市／煮蛋炒飯同以前一樣唔顯示，洗衫晾衫保留 v139 原句。
- 冇改：分數同抬手／揸實次數繼續累積（冇清零）；抬臂達標判定、v137 重新準備規則、握力器計數門檻、`numHands:2`、信心值 0.20/0.18/0.18、`runningMode:'VIDEO'`、`PUBLIC_GAME_WORK_INTERVAL_MS=1000/30`、`PUBLIC_CANVAS_MAX_EDGE=1600` 全部不變；冇任何嘢變嚴；完場仍然只由計時器（或者撳停止）決定；Level 5、Level 6 其他遊戲冇改。
- QA 鈎（公開版冇）：`__qa.setTimeLeft()`、`__qa.closeReward()`；`shopStory`／`laundryStory`／`cook` 狀態多咗 `rounds`、`summary`、`timeLeft`。
- Tests：新增 `tests/v141-story-auto-repeat.test.mjs`（16：標記、時間判斷、三個遊戲嘅接線同成績句、之後幾轉劇本同第一轉一樣、Level 3／4 超市同洗衫晾衫全流程——做完 → 自動第 2 轉 → 真抬手照計分 → 剩 6 秒喺完場畫面完；煮蛋炒飯全流程——第 1 碟 → 第 2 碟用同一個基準、真揸實照計 → 剩 10 秒唔再開第 3 碟）。`tests/v139-laundry-story.test.mjs` 一條 regex 跟新寫法更新。15 個標記測試檔升到 v141。
- Validation：兩組測試 755 個（297＋458）752 pass／3 skip／0 fail；`tools/checkjs.sh` 11 OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 223 files（內置守門全部通過）；`rg -c "__qa" dist/public/index.html` → 0；dist 載入冇 page error，有 `storyRoundCanRepeat`／`cookStartNextRound`；三個標記 `v141-20261125-story-repeat`＋`perf v141`。
- QA 對照表 `ych_rehab_qa_artifacts/v141/v141-qa-contact-sheet.png`（Playwright 測試假動作：iPad 橫向 1180×820、直向 820×1180、筆電 1413×653）。未喺真機／真病人試過。
- 順手見到、今次冇改：(a) 煮蛋炒飯完成畫面嗰句「包括握放、手腕畫圈、前臂旋轉估算、手肘屈伸、伸手及舀取轉移」係舊版手勢玩法嘅字，握力器版其實只有揸實／放鬆；(b) 之後幾轉嘅購物單／衫同第一轉一樣，未有輪流換款；(c) 原始碼版（有錄影功能嗰個）連續 15 次成功會彈「治療師參考：可考慮進階」，玩耐咗會出現多啲——公開版係試玩模式，唔會彈。

## 2026-11-25 v142 — 超市／洗衫晾衫每轉換款；「好波」歡呼只留畀保齡球、籃球；煮蛋炒飯完成字句
- 治療師睇完 v141 之後三個跟進：
  1. 「購物單輪流換款」——好啊。
  2. 「啲遊戲除咗保齡球同埋籃球之外，唔要最尾嗰句『好波』」。
  3. 煮蛋炒飯完成畫面嗰句舊字（握放、手腕畫圈⋯）——Ok，改返。
- 追查「好波」：`playHaoboCheer()`（`audio/haobo_cheer.mp3`）有四個地方播——保齡球擊中、籃球入樽、超市最後一件收好、洗衫晾衫最後一件入櫃。後兩個係 v125／v139 照抄保齡球嘅完場音效；v141 自動再嚟之後每轉都會聽到一次。
- 改動：
  1. 每轉換款 `storyRoundPick(pool,n,round)`：由 pool 第 `(round-1)*n` 樣開始順序攞 n 樣，攞到尾返轉頭；第 1 轉永遠係頭 n 樣（同以前完全一樣，主畫面「約 N 次抬手」亦不變）。n 同 pool 一樣長就改為每轉換一半次序。
     - 超市 `buildShopList(sizeKey,round)`：之後幾轉用 `SHOP_LIST_ROTATION`（蘋果、豉油、橙、牛奶、菜心、雞蛋、米、廁紙，八樣）。短單 4 張單輪流（蘋果豉油／橙牛奶／菜心雞蛋／米廁紙）；中單 2 張單輪流（蘋果豉油橙牛奶／菜心雞蛋米廁紙）；長單每轉向後移 6 樣。米、廁紙本身一直喺 `SHOP_ITEMS`，有圖、貨架同廚櫃畫法都係現成。第 2 轉起開場副題改為「第 N 轉 · 換咗新購物單」。
     - 魚冇放入輪流清單：試過，`fridge_fish.png` 又扁又淺色，擺上貨架浮喺木板上面、睇唔清。
     - 洗衫晾衫 `buildLaundryList(sizeKey,round)`：少（3 件）兩批衫輪流；中（4 件）三批輪流；多（6 件）六件全洗，只係換次序。
     - 每轉抬手次數：洗衫晾衫每轉一樣；超市因為蘋果／橙要攞兩個，冇生果嗰轉會少幾下（中單 22 → 16 下）。
  2. 「好波」：超市、洗衫晾衫完場只播拍手聲（`playApplauseSound()`），唔再 `playHaoboCheer()`，亦唔再預載音檔。保齡球、籃球不變。茶樓、麻雀摸牌、啤牌揭牌本身冇播過。
  3. 煮蛋炒飯完成畫面 `cookAdvance()`：握力器版（`isLevel6DigiflexTask()`，公開版一定係）改為「你完成咗全部 12 個步驟，每一步都係揸實握力器、再放鬆，一下一下煮出嚟。」＋細字「本活動為虛擬煮食訓練；網頁不識別實體工具，亦不量度握力或捏力。」；舊句只留喺非握力器分支。
- 冇改：抬臂達標判定、v137 重新準備規則、握力器計數、v141 自動再嚟同時間規則、成績頁句子、`numHands:2`、信心值 0.20/0.18/0.18、`runningMode:'VIDEO'`、`PUBLIC_GAME_WORK_INTERVAL_MS=1000/30`、`PUBLIC_CANVAS_MAX_EDGE=1600`；冇任何嘢變嚴；Level 5、Level 6 其他遊戲冇改。
- Tests：新增 `tests/v142-story-rotate-no-cheer.test.mjs`（12：標記、輪流規則、超市／洗衫每轉清單、之後幾轉劇本照自己張單砌、「好波」只剩保齡球同籃球兩處、煮蛋炒飯字句、偵測設定不變；Level 3／4 超市同洗衫晾衫連玩三轉全流程——每轉清單啱、收好嘅嘢同張單一致）。`tests/v141-story-auto-repeat.test.mjs` 兩條斷言跟新寫法更新。標記測試檔升到 v142。
- Validation：兩組測試 767 個（297＋470）764 pass／3 skip／0 fail；`tools/checkjs.sh` 11 OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 223 files（內置守門全部通過）；`rg -c "__qa" dist/public/index.html` → 0；dist 載入冇 page error；三個標記 `v142-20261125-story-rotate`＋`perf v142`。
- QA 對照表 `ych_rehab_qa_artifacts/v142/v142-qa-contact-sheet.png`（Playwright 測試假動作：iPad 橫向 1180×820、直向 820×1180、筆電 1413×653）。聲音改動只有測試驗證，冇真機聽過。未喺真機／真病人試過。

## 2026-11-26 v142（續）— 屋企畫面啲貨放入廚櫃／雪櫃；衫放入籃入面；太陽喺竹上面
- 治療師睇完 v142 對照表（未推送）之後三個畫面問題：
  1. 「點解豉油同埋啲乾貨會凌空？應該要放入櫃入面」。
  2. 「啲衫都係應該喺個籃入面而唔係喺個籃嘅後面」。
  3. 「個太陽應該喺條竹嘅上面」。
- 三樣都係舊畫法（v125 屋企畫面、v139 洗衫晾衫），唔係 v142 整出嚟；正式網站 v141 都係咁。
- 原因同改動（全部只係畫面，冇掂偵測同計分）：
  1. 屋企畫面：以前貨品位置係「畫面闊／高嘅固定比例」，同背景圖入面個廚櫃、雪櫃冇關係，而且橫額啱啱遮住廚櫃，所以啲乾貨畫咗落櫃底下面幅瓷磚牆度。而家 `SHOP_HOME_CABINET`／`SHOP_HOME_FRIDGE` 記低層板喺背景圖入面嘅位置（佔成幅圖嘅比例），`shopHomeBgRect()` 用返同背景一樣嘅「鋪滿」計法，`shopHomeLayout()` 逐格計位：乾貨企喺廚櫃下層層板、鮮食放雪櫃層架，每格大細唔超過嗰格高度；件數多就每層排密啲。`drawShopImgSink()` 貼底畫＋細陰影；飛入去嘅落點同之後畫嘅位置一樣。
     - 橫額讓位：橫向搬去右上（雪櫃頂，`drawLaundryBanner` 嘅範圍寫法，太長會分兩行）；直向搬去度數面板右邊。被橫額遮住嘅雪櫃第一層唔放嘢。
     - 「廚櫃」「雪櫃」改做白底細標籤（櫃底、雪櫃抽屜位），兩塊半透明白底板刪走。
  2. 衫籃 `drawLaundryBasket()`：以前先畫衫、再成個籃冚上去，件衫企到好高，喺窿仔度睇落似喺籃後面。而家分三層：成個籃 → 衫（只准喺籃口同籃身範圍，`LAUNDRY_BASKET_SHAPE`）→ 再補返前面籃邊同籃身。衫放低咗、斜擺，下半截被前面籃身遮住。洗衣房、露台、房三個畫面個籃一齊改。
  3. 太陽 `laundrySunSpot()`：停喺竹上面嘅天空（右上，橫額右邊、頂部按鈕下面），大細跟住可用空間（筆電畫面矮，太陽細啲）。升起動畫照舊由下面升上去。
- 冇改：抬臂達標判定、重新準備規則、每轉換款、自動再嚟、成績頁、所有偵測設定。Level 5 冇掂；Level 6 筷子仍然 `gameType:'dwell'`。
- QA hook（公開版冇）：`__qa.shopStory.homeLayout()`、`__qa.laundryStory.sunSpot()`。
- 細螢幕後備（唔係主要裝置，只係唔好畫錯）：手機橫向時廚櫃喺頂部按鈕下面擺唔落，乾貨改為企喺廚櫃枱面（`SHOP_HOME_CABINET.counter`）；只有廚櫃層格真係擺唔落（剩低高度少過貨品 75%）先用，部門筆電照放廚櫃。手機直向太窄，橫額照舊放度數面板下面。
- Tests：新增 `tests/v142-story-scene-fit.test.mjs`（15：畫法接線；手機橫向乾貨企喺枱面；iPad 橫向／直向／筆電 × 中單／長單，每件貨都企喺圖入面嘅層板、喺櫃／雪櫃範圍入面、冇被橫額遮住；三個畫面太陽成個喺竹上面、喺畫面入面、喺頂部按鈕下面）。
- Validation：Node 測試兩組前景跑 297 ＋ 485 ＝ 782：779 pass／3 skip／0 fail；`tools/checkjs.sh` 11 OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 223 files；`rg -c "__qa" dist/public/index.html` → 0；dist 載入冇 page error。標記不變（`v142-20261125-story-rotate`，未推送過）。
- QA 對照表更新 `ych_rehab_qa_artifacts/v142/v142-qa-contact-sheet.png`（加咗三項修正嘅前後對比）。Playwright 測試假動作；未喺真機／真病人試過。

## 2026-11-26 v143 — 設定頁簡化（助理只需揀患側／目標角度）；遊戲畫面字句大減
- 治療師回饋：「我啲助理話setting太多parameters好難操作, 唔知個病人要玩啲乜嘢」；時間「直接做長嘅就OK，因為其實唔需要短嘅，因為攰嘅話病人自己都會識停」；「遊戲版面都太多規則同埋無謂嘅字眼，病人都睇唔晒，唔使show出嚟 (但係show角度係OK嘅)」；「尤其係麻雀遊戲，一贏咗就好似太多字眼」。
- A. 設定頁 `#screen-start`：
  - 一入去只見「患側方向」大掣；Level 3／4 加「肩屈曲目標」。Level 4 只顯示 60／90／120／150／180（`SHOULDER_TARGET_COMMON_L4`），撳「更多角度」先見晒 13 個；Level 3 照舊 30／40／50／60。
  - 其餘全部收入 `<details id="advancedSettings">`「進階設定（治療師用）」，預設摺埋，每次揀遊戲都會自動摺返：訓練方式、左右手檢查（獨立一張卡 `#handCheckBlock`）、晾衫／雪櫃／煮飯／筷子難度、訓練模式、遊戲時間、目標保持／物件停留、字體大小。
  - 購物單長度、衫量、點心顯示模式三條掣由「揀遊戲」頁搬入進階設定（`renderSceneOptionBars()` → `#sceneOptionSlot`），預設值冇變（中單／中／模擬茶樓）。揀遊戲頁而家只有遊戲卡。
  - 遊戲時間預設由 5 分鐘改做 15 分鐘（`state.duration: 900`）。5／10 分鐘仍然喺進階設定入面。停止／休息／暫停掣照舊。
- B／C. 病人畫面字句（`simpleScreenText()`；遊戲台 class `simple-words`、慶祝畫面 class `simple`）：
  - Level 3／4：頂部只留「完成次數」「時間」同角度面板（連細字「相機估算，只供參考」）；「得分」「正確」收埋。故事橫額（超市、洗衫晾衫）只留一句動作（冇「抬高手，」、冇第二行）。麻雀／啤牌枱邊只留一行（「仲差 N 隻食糊」／「仲有 N 張未揭」），贏咗只出「食糊！」／牌型名，冇番數行。
  - Level 5／6：左上角指示句、麻雀／啤牌說明面板、「有效連續成功 n/15」唔顯示；提示泡只留第一行；煮蛋炒飯每揸一下嗰個提示泡唔出（下面「已揸 n / N 下」照舊）；手揸住嘢時只留動作字。
  - 慶祝畫面：大標題＋圖＋最多一行短句（麻雀：牌型同番數；晾衫：「現在 N 種顏色」；煮飯第二碟起：「第 N 碟」）。升級層名、說明段落、進度條、「稍後自動繼續」唔顯示。煮蛋炒飯完成畫面嘅說明句同免責細字因此唔顯示；同一句免責聲明仍然喺開始前嘅安全畫面。
  - 語音提示冇改。
- 冇改：所有偵測設定同門檻、計分、時間計算、升級規則、每轉換款／自動再嚟、成績頁、記錄內容。Level 5 玩法冇掂；Level 6 筷子仍然 `gameType:'dwell'`。冇任何嘢變嚴。
- 標記 → `v143-20261126-simple-setup`（`CACHE_VERSION`、`LEVEL_APP_BUILD`、manifest `start_url`、`perf v143`）。
- Tests：新增 `tests/v143-simple-setup.test.mjs`（14，包 4 個 Playwright 實跑）。更新三個舊測試去配合新版面：`v74-teahouse`（模式掣喺進階設定）、`v99-hand-check-lock-privacy`（先打開進階設定）、`v141-story-auto-repeat`（慶祝畫面短句）。17 個測試檔嘅標記由 v142 改 v143。
- 直向麻雀／啤牌：大橫額「食糊！」出緊時，上面嗰句細字唔再重複畫（淨係畫面）。
- Validation：Node 測試兩組前景跑 297 ＋ 500 ＝ 797：794 pass／3 skip／0 fail；`tools/checkjs.sh` 11 OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 223 files；`rg -c "__qa" dist/public/index.html` → 0；dist 載入冇 page error，設定頁喺 dist 一樣只得兩張卡。
- QA 對照表 `ych_rehab_qa_artifacts/v143/v143-qa-contact-sheet.png`（前後對比：設定頁、揀遊戲頁、故事橫額、麻雀／啤牌、慶祝畫面；iPad 橫向／直向、部門筆電、手機設定頁）。Playwright 測試假動作；未喺真機／真病人試過。
- 第二輪（治療師睇完第一版之後）：「Setting page: need the should AROM target degree and training time too. Also, the mahjong for level 3 and 4 should be larger and need to tell what 糊 the patient just won.」；Level 6 晾衫「要移手再夾」；「please make the level 6 laundry game easier to detect (make the detection method similar to level 6 poker cards please - always show the “浮標”)」。
  - 設定頁：「遊戲時間」卡（`#durationCard`，5／10／15 分鐘，預設 15）搬返出嚟，同「患側方向」「肩屈曲目標」一齊顯示；其餘仍然喺進階設定。
  - Level 3／4 麻雀：牌排兩行、放大（iPad 橫向約 1.7 倍）；食糊橫額寫「食糊！」＋牌型同番數（`dealMahjongFanText`，例如「對對糊 3 番」）。摸牌／達標判定冇改。
  - Level 6 晾衫（衣夾）：預設改用「洗衫晾衫」故事版面（`state.laundryPegStory`，`isLaundryPegStoryGame()`；模組 `laundryPeg*`）。七個階段同 Level 3／4 一樣（入機 → 洗衫 → 晾衫 → 晒乾 → 收衫 → 摺衫 → 入櫃），但每一步改做：移手去橙色虛線圈 → 揸實衣夾夾起 → 件衫跟住手形浮標 → 去到目的地停 0.4 秒（`LEVEL6_AUTO_PLACE_MS`，紅弧行滿）自動放低。開機掣＝夾一下（範圍放大）。中衫量 4 件衫＝一轉 25 下，做完自動再嚟。
  - 偵測同 Level 6 啤牌／麻雀（v140）共用同一個 `picker`：手形浮標一直顯示（`level6CursorAlwaysShown`）、紅圈＝鏡頭見到隻手、到位 0.3 秒即準備（`level6QuickReadyEnabled`）、揸實衣夾停喺件衫上面都夾得起。夾起之後件衫唔會跌：鬆手、鏡頭一時睇唔到手都照跟住（睇唔到手嗰陣浮標同件衫留喺最後位置、唔計停留時間）。冇扣分、冇限時。v129 衫架遊戲「下一件要先張開手」嗰條規則喺故事版面唔適用。
  - 舊版衫架遊戲（一架／着燈兩架／着燈四架／分類兩架／分類四架）原封不動，喺進階設定「晾衫版面」揀返（`data-laundry-difficulty` 次序 `story, basic, zones2, zones, sort2, sort`）。Level 3／4 洗衫晾衫故事冇改。
  - 版面修正：直向冇角度面板時橫額放喺按鈕下面；階段條由左下角時間牌右邊開始。
  - Tests：新增 `tests/v143-peg-laundry-story.test.mjs`（7，包 6 個 Playwright 實跑：夾起／鬆手唔跌／睇唔到手浮標仍在／開機掣／一轉 25 下／版面唔遮按鈕／舊衫架仍在）；`v143-simple-setup` 而家 16 個。舊測試凡係開衫架遊戲嘅都加 `laundryPegStory:false`（level67-interactions、v71、v78、v92、v96、v119、v123、v128、v129、v136），另更新 v131、v139、v140 嘅原始碼比對。
  - Validation（第二輪）：Node 測試兩組 297 ＋ 508 ＝ 805：802 pass／3 skip／0 fail；`tools/checkjs.sh` 11 OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 223 files；dist 冇 `__qa`、載入冇 page error。
  - QA 對照表更新（同一個檔）：加入設定頁時間卡、麻雀放大＋牌型、Level 6 晾衫六格偵測示範同其餘步驟、筆電／直向。Level 6 晾衫偵測係新嘅；用測試假手部畫格，未喺真機／真衣夾試過。
  - 已知：設定頁 Level 6 頂部嗰句通用說明（「三指張開 → 輕捏拿起 → 移動 → 張開放下」）未改；故事入面如果手啱啱喺起點同目的地中間，可以唔點移手就完成一步（保持寬鬆，冇加限制）。

## 2026-11-26 v144 — Level 3／4「香港遊」：舉起望遠鏡睇風景，集香港地標閃咭（77 張）
- 治療師回饋：有病人話 Level 3「淨係遞手咋嘛」；治療師要求相片場景「起碼要有50張相，包括香港唔同嘅地標……仲要係造成好似Pokemon咁閃咭先得」，之後再提議「第一人視覺，去到香港某個地點，就落車？攞望遠鏡去望風景，攞住望遠鏡呢一下就可以開始叫個病人舉手咁樣有故事啲」。
- 改動（只係 Level 3／4 公開版揀「荃灣街景相片」嗰格；格仔標題改做「香港遊」，封面 `img/advanced/hk_tour_thumb.jpg`）：
  - 流程：到站（「第 N 站 · 呢度係邊度？」，前面風景矇查查）→ 病人舉手，畫面入面對望遠鏡跟住升上去 → 達標一次＝望遠鏡望清楚一忽（四忽，次序隨機）→ 第四次望晒，彈出一張閃咭（地標名、地區、1–3 粒星、編號，彩虹閃邊）→ 飛入相簿 → 坐車去下一站（「下一站：？？？」→「到站，落車！」）。
  - 77 個地標（`HK_CARD_LIST`，`img/cards/<id>.jpg` 720×540），每轉洗牌，全部去過一次先會重複，唔會連續兩站一樣。包括荃灣（仁濟醫院、三棟屋、圓玄學院、西方寺、荃灣街市街等）同幾張舊相（珍寶海鮮舫 1985、舊立法會大樓 1987）。
  - 成績頁多一句「香港遊：今次去咗 N 個地方，集到 N 張閃咭。」同今次集到嘅閃咭格（`#cardAlbumSummary`）。相簿只計今次訓練，冇儲存。
  - 矇查查效果用細畫布縮放（冇用 canvas filter，舊 iPad 都得）。相未載入時用純色底，唔會卡住。
- 相片來源：全部係 Wikimedia Commons 可公開使用授權（CC BY／CC BY-SA／CC0／公有領域），逐張記喺 `image-sources.json`（作者、授權、原圖連結、改動），網頁底「圖片來源」加咗攝影者名單。旅遊發展局網站嘅相要書面同意先用得，所以冇用。
- 冇改：抬臂達標判定、`shoulderFlexionController`、重新準備規則（v137）、計分、時間、所有偵測設定。模組只讀 `shoulderFlexionState.progress` 嚟畫望遠鏡高度。冇任何嘢變嚴。Level 5「荃灣街景相片」配對遊戲同佢六張相原封不動；Level 6 筷子仍然 `gameType:'dwell'`。
- 留意：每第四下（影到閃咭嗰下）動畫連坐車約 6 秒，期間唔計新一下，等於細休息；其餘三下約 1.3 秒。
- 標記 → `v144-20261126-hk-tour-cards`（`CACHE_VERSION`、`LEVEL_APP_BUILD`、manifest `start_url`、`perf v144`）。離線包多咗約 6.5 MB 相片。
- QA hook（公開版冇）：`__qa.photoCards`（`state/trigger/finish/setAnimElapsed/setCard/setLift/list/geometry`）。
- Tests：新增 `tests/v144-hk-tour-cards.test.mjs`（7：≥50 張咭、每張有中英文名／地區／星級／細檔相；每張相有 Commons 來源同可用授權；四下影到一張咭、下一站唔同；動畫期間再觸發唔計；全部去過先重複；模組冇寫入控制器狀態、冇用 canvas filter；場景卡／成績頁／英文字接線）。`tsuenwan-photo-assets` 改為分開檢查原本六張相同閃咭相。18 個測試檔嘅版本標記更新。畫布文字全部經變數（配合 v138 英文對照測試）。
- Validation：Node 測試兩組 297 ＋ 515 ＝ 812：809 pass／3 skip／0 fail；`tools/checkjs.sh` 11 OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 301 files（public index sanitized）；dist 冇 `__qa`、載入冇 page error，Level 3 揀遊戲頁見到「香港遊」同新封面。
- QA 對照表 `ych_rehab_qa_artifacts/v144/v144-qa-contact-sheet.png`（iPad 橫向全流程、iPad 直向、部門筆電、手機、成績頁、新封面）。Playwright 測試假動作；未喺真機／真病人試過。
- 未做：茶樓點心場景加到 30 款點心（下一版）。

## 2026-11-27 v145 — Level 3／4「茶樓飲茶」：舉手揭蒸籠，30 款點心，同屋企人剔滿點心紙就埋單
- 治療師回饋：病人話「Level three拼圖同點心會改嘅，最後都係冇改到」；治療師要求「點心都起碼有30款啦，否則食嚟食去都係嗰幾味」，並指示「下一版加入30款點心，玩法照之前傾好嘅做」（點心紙＋屋企人：有後果、有懸念、有終點）。
- 改動（只係 Level 3／4 公開版「茶樓飲茶」嘅「模擬茶樓」畫面；新封面 `img/dimsum/yum_cha_thumb.jpg`）：
  - 流程：圓枱後面坐住嫲嫲、爺爺、媽媽、細路（冇名牌）；點心紙列出今枱六款 → 一籠蓋住嘅蒸籠上枱（「舉手揭蒸籠 · 今籠係咩？」）→ 病人舉手，蓋跟住升，入面只見蒸氣 → 達標一次＝蓋揭開，睇到今籠係咩點心（讀出點心名）→ 點心轉去一位屋企人面前，佢講一句（「好味！」「夠晒熱！」「我最鍾意！」「我要食！」等，四個人輪流）→ 點心紙剔一格 → 六格剔晒：「食飽喇，埋單！」紅色「埋單」印 → 第 2 枱，六款新點心。
  - 30 款點心（`YUM_CHA_LIST`，`img/dimsum/<id>.png`）：蝦餃、燒賣、叉燒包、糯米雞、鳳爪、排骨、牛肉球、腸粉、蘿蔔糕、馬拉糕、蛋撻、奶黃包、流沙包、春卷、鹹水角、芋角、煎堆、潮州粉果、鮮竹卷、金錢肚、小籠包、灌湯餃、棉花雞、千層糕、芒果布甸、豆腐花、叉燒酥、鍋貼、雞扎、馬蹄糕。每枱六款，洗牌後派；30 款出齊先會重複，重新洗牌後第一枱亦唔會同上一枱重複。（原本想加「山竹牛肉」，但同「牛肉球」係同一款，改做「馬蹄糕」。）
  - 成績頁多一句「飲茶：今次同屋企人食咗 N 籠點心，埋咗 M 次單。」同今次食過嘅點心格（沿用 `#cardAlbumSummary`）。只計今次訓練，冇儲存。
  - 直向畫面：點心紙喺下面（iPad 兩行三格）；手機直向因為右下角有鏡頭小窗，點心紙放左邊一行六格。
- 圖片：`img/dimsum/` 37 個檔（30 款點心＋蒸籠＋蓋＋四位屋企人＋封面），共約 2.1 MB，全部係電腦生成插圖（其中蝦餃／燒賣／叉燒包／糯米雞係原有 `img/advanced/steamer_*.png` 縮細）。唔係真實食物或真人相；網頁底「圖片來源」已寫明。
- 冇改：抬臂達標判定、`shoulderFlexionController`、重新準備規則（v137）、計分、時間、所有偵測設定。模組只讀 `shoulderFlexionState.progress` 嚟畫蓋升幾高。冇任何嘢變嚴。「看到自己」鏡頭畫面嘅點心遊戲、Level 5 茶樓點心、Level 6 筷子（仍然 `gameType:'dwell'`）原封不動。舊 `drawTeahouseScene` 程式保留（唔再畫出嚟）。
- 留意：每籠動畫約 2.7 秒（揭蓋 1.05 ＋ 遞 0.65 ＋ 反應 0.8 ＋ 0.2）；每枱第六籠連埋單約 5.1 秒，期間唔計新一下，等於細休息。點心名同「食飽喇，埋單！」會讀出聲（跟返網頁原有語音設定）。
- 標記 → `v145-20261127-yum-cha`（`CACHE_VERSION`、`LEVEL_APP_BUILD`、manifest `start_url`、`perf v145`）。離線包多咗約 2.1 MB。
- QA hook（公開版冇）：`__qa.yumCha`（`state/trigger/finish/setAnimElapsed/setLift/settle/list/geometry`）。
- Tests：新增 `tests/v145-yum-cha.test.mjs`（8：30 款唔重複、中英文名、細檔圖；蒸籠／屋企人／封面檔齊、資料夾冇多餘檔、圖片來源有寫明；六下完成一枱、屋企人輪流、埋單後新一枱唔重複；動畫期間再觸發唔計；30 款出齊先重複（連續三轉）；「看到自己」唔會啟動；模組冇寫入控制器狀態、冇用 canvas filter、畫布文字經變數；封面／成績頁／英文字接線）。18 個測試檔嘅版本標記更新。揀遊戲頁卡片保留 v138 嘅 `goalText` 一行，另加 `cardGoal`。
- Validation：Node 測試兩組 297 ＋ 523 ＝ 820：817 pass／3 skip／0 fail；`tools/checkjs.sh` 11 OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 338 files（public index sanitized）；dist 冇 `__qa`、載入冇 page error，Level 3 揀遊戲頁見到新封面。
- QA 對照表 `ych_rehab_qa_artifacts/v145/v145-qa-contact-sheet.png`（iPad 橫向全流程、iPad 直向、手機、部門筆電、成績頁、新封面）同 `v145-all-dimsum.jpg`（30 款點心一覽）。Playwright 測試假動作；未喺真機／真病人試過。
- 已知：手機直向畫面細，點心紙字較細；屋企人冇名牌；封面圖喺揀遊戲頁比較細。

## 2026-11-27 v146 — 全部遊戲指示改短句口語；啤牌放錯牌會收走
- 治療師回饋：「all the games instructions are too complicated. just now the patient said he didn't understand. the verbal instructions sentences are too long and not clear (maybe not local cantonese enough)」。另問啤牌可否由病人自己決定幾時放牌；確認後嘅做法：「when the patient placed the wrong card, the card will disappear, instead of putting back to its original position」。
- 字句做法（只係公開版 Level 3–6；另一條流程字句原封不動）：一句一件事、每句約十個字內（最長 12 字）、只講動作、用口語；畫面大字同讀出嚟嘅字一樣；同一樣嘢唔講兩次；治療師用嘅字眼（角度、相機、患側）唔讀畀病人聽。
  - 規則頁：標題＋兩至三句有編號嘅大字＋「慢慢嚟，唔使急」。讀出＝畫面嗰幾句。新函式 `plainStartLines()`／`plainStartSpeech()`／`plainRulesHtml()`／`plainSay(plain, formal)`／`storySay()`。
    - Level 3／4：「舉高隻手，X」「放低隻手，再嚟過」（X＝打保齡／射籃／買餸／用望遠鏡睇風景／揭開蒸籠／洗衫晾衫／揭牌／摸牌）；雙手舉棍：「兩隻手揸住支棍」「一齊舉高，X」「放低支棍，再嚟過」。
    - Level 5：「揸拳頭，攞起…」「擺入／擺去…」「打開隻手，放低」；啤牌「睇上面要邊隻花」、麻雀「揀一組牌」行先。
    - Level 6：「三隻手指，揸起…」「擺去…」「停一停，就放低」；筷子「筷子尖指住點心／停一停，就夾起／夾去隻碟，停一停」；衣夾「隻手去着燈嗰度／揸實衣夾，夾起／擺到目的地，停一停」；煮蛋炒飯「揸實握力器／再放鬆／咁就計一下」。
  - 以前規則頁讀完，一開波又再讀一次「遊戲開始。……」，而且 Level 3 讀嘅係「張開手，輕輕合手拿起…」、Level 4 讀嘅係「前臂放在桌面…」，同舉手動作唔啱。公開版而家唔再讀呢句。開局總字數由約 41–93 字減到 24–46 字。
  - 玩緊嘅短句：攞住之後「攞住喇，擺去收牌區。」「攞住喇。擺入同色嘅籃，打開隻手。」「夾住喇，擺去衫架。」；畫面標籤「打開隻手／擺去放牌區／擺去花盤／放鬆衣夾」；讚好輪流講「做得好！／好準呀！／好穩陣！／好叻呀！／好嘢！」；麻雀「新一局。揀一組牌，砌到食糊。」「食糊！」；啤牌「新一輪。攞N張紅心。」；雪櫃「買完餸返嚟喇！將啲嘢放入雪櫃。」；膊頭「舉高啲，停住。」「舉住唔好放。」；煮蛋炒飯每步「步驟名＋揸實，放鬆，做N下。」，做完一步講「打好蛋喇」等，最後「蛋炒飯煮好喇！好叻呀！」；動物提示「有動物阻住，搬開佢。」；故事步驟讀出時「抬高手，」統一做「舉高隻手，」。
  - `localization.js` 加咗 104 條英文對照。
- 啤牌（Level 5 同 Level 6 共用）：錯花色嘅牌放低喺收牌區 → 隻牌收走（`c.gone = true`＋一個圈），唔再彈返原位。照舊扣 3 分、有提示聲同「呢張係X。要揀Y。」。要嘅花色牌數冇變，一定砌得完一輪。喺收牌區外面鬆手：隻牌照舊返原位（冇改）。麻雀冇改。
- 冇改：所有偵測、判定門檻、計分、時間、遊戲步驟；冇任何嘢變嚴。Level 6 筷子仍然 `gameType:'dwell'`；`numHands:2`、信心值 0.20／0.18／0.18、`runningMode:'VIDEO'`、`PUBLIC_GAME_WORK_INTERVAL_MS=1000/30`、`PUBLIC_CANVAS_MAX_EDGE=1600` 不變。校準頁、設定頁、成績頁字句冇改；免責字句（網頁不識別實體工具，亦不量度握力或捏力）仍然喺校準頁嘅治療師說明，「角度只屬相機訓練估算」仍然喺揀 Level 頁；只係唔再喺規則頁顯示同讀畀病人聽。舊嘅公開版規則字句程式保留喺原位（唔再用）。
- 標記 → `v146-20261127-plain-instructions`（`CACHE_VERSION`、`LEVEL_APP_BUILD`、manifest `start_url`、`perf v146`）。
- QA hook（公開版冇）：`__qa.rulesFor({level,theme,show})`、`__qa.cards.place(wantCorrect)`（將一張牌搬入收牌區放低；Level 6 用假手部畫格）。
- Tests：新增 `tests/v146-plain-instructions.test.mjs`（11：全部設定組合嘅開局句子 2–3 句、每句 ≤12 字、冇箭咀／括號／治療師字眼；讀出＝畫面；每句有英文；另一條流程字句仍在；玩緊嘅短句有英文；錯牌收走（原始碼＋Level 5／Level 6 實跑，一輪仍然完成到）；收牌區外鬆手照舊；28 個遊戲規則頁實跑；開波唔再重複讀）。更新 `v143-simple-setup`（拿住提示新字、「食糊！」）、`v71-laundry-order`（閃燈嗰個架）。19 個測試檔嘅版本標記更新。
- Validation：Node 測試兩組 297 ＋ 534 ＝ 831：828 pass／3 skip／0 fail；`tools/checkjs.sh` 11 OK；`node --check service-worker.js`；`git diff --check` 乾淨；`./scripts/build-dist.sh` → 338 files（public index sanitized）；dist 冇 `__qa`、載入冇 page error。
- QA 對照表 `ych_rehab_qa_artifacts/v146/v146-wording-before-after.png`（20 個遊戲開局讀出字句前後對照）同 `v146-qa-contact-sheet.png`（規則頁前後、啤牌錯牌四格）。Playwright 測試假動作；未喺真機／真病人試過，亦未聽過真機讀出嚟嘅效果（口音視乎部機嘅廣東話語音）。
- 已知／未做：規則頁標題仍然係「遊戲規則」；Level 3／4 洗衫晾衫開局句「舉高隻手，洗衫晾衫」較籠統（之後每步會讀「舉高隻手，將衫放入洗衣機」等）；玩緊嘅畫面提示（揸拳頭／夾住／停住等）同點心落單句冇改；錯牌照扣 3 分。

## 2026-11-27 v147 — 大電視：綠色偵測框、Level 3／4 主角鎖定、鏡頭 640×360、顯示速度
- 治療師回饋：平板同大電視玩嘅時候有延遲；大電視擺喺門口，行過嘅人會搶走追蹤。現場裝置：大電視接 HP Windows 手提電腦，用手提電腦自己個鏡頭，Level 3–6 都會玩。治療師指示：「ROI 綠色偵測裁剪框…預設 76% 闊度，支援左右拉桿並存入 localStorage…遊戲時隱藏綠框」「Level 3/4 主角鎖定：校準時記低膊頭闊度與中心位置，細過 60% 或單幀異常大跳躍即拒絕」「鏡頭解像度改為 640×360（理想幀率 30）；移除隱形鏡頭畫面多餘模糊濾鏡，指示框模糊改純色；維持現有偵測門檻及 Level 5/6 無平滑」「設定頁加「顯示速度」開關（預設關閉）」。
- 綠色偵測框（校準頁）：
  - 新卡 `#detectBoxCard`「偵測範圍（綠框）」：兩條拉桿（左邊界／右邊界）、「還原預設（中間 76%）」、闊度標籤。只喺橫向鏡頭畫面出現；直向畫面（企起嘅平板）唔裁剪。設定存喺 `localStorage`（`fthue.detectBox.v147`，只有兩個數）。最窄 30%。
  - 校準畫面顯示成幅鏡頭畫面（`.calib-wrap.full-frame`），綠框外面變暗；遊戲入面冇綠框。
  - 做法：每一幀先將綠框範圍畫落一塊記憶體入面嘅細畫布（`detectBoxCropSource`），模型只睇呢塊畫布；交返嚟嘅座標用 `detectBoxRemapLandmarks` 換算返成幅畫面嘅比例，之後所有遊戲邏輯照舊。手模型左右各留 6% 邊（手喺框邊唔會被切走）；Level 3／4 嘅姿勢模型用正綠框。綠框拉到全闊＝唔裁剪，行返以前條路。
  - `cameraPointToCanvas`：手可以去到嘅範圍＝原本安全範圍同綠框嘅重疊位，所以預設框同以前一樣；收窄咗個框，隻手仍然去到畫面兩邊。
- Level 3／4 主角鎖定（`shoulder-flexion-controller.js`：`SUBJECT_LOCK_CONFIG`、`subjectMeasure`、`createSubjectLock`）：
  - 校準時記低膊頭闊度同中心位。遊戲入面，膊頭闊度細過記低嗰個嘅 60%（＝遠處嘅人），或者中心位一幀之內跳遠過一個膊頭闊度（＝換咗人），呢一幀唔交畀遊戲。
  - 唔交嘅時候：遊戲停喺原狀（沿用現有「冇新畫面」嘅處理），唔扣分、唔當放低手。位置跳 2.5 秒後、大細 6 秒後自動重新認人，所以病人真係移咗位都唔會卡死。重新校準會清走記錄。
  - 冇改任何動作判定門檻；Level 5／6 原有嘅手部鎖定冇改、冇收緊。
- 效能：
  - 鏡頭要求由 960×540 改做 640×360，理想每秒 30 幀（`CAMERA_LONG_EDGE`／`CAMERA_SHORT_EDGE`／`CAMERA_FRAME_RATE`）。網址加 `?cam=hd` 用返 960×540 做現場對比。
  - 白色背景遊戲入面睇唔到嘅鏡頭畫面唔再做模糊濾鏡；指示框（`.adv-panel`）由半透明模糊改做純白色。
  - 姿勢模型加現場測試開關 `?poseDelegate=cpu|gpu`（預設冇變）。
- 顯示速度：設定頁「進階設定」入面新卡 `#speedDisplayCard`「顯示速度」（預設關，`fthue.speedDisplay.v147`）。開咗之後遊戲左下角顯示「速度 v147 每秒 N 幀／追蹤 N 毫秒／鏡頭 W×H」。`?perf=1` 嘅詳細框照舊，另加 姿勢模型、偵測框、主角鎖定、路人拒絕。
- 冇改：所有偵測同判定門檻、計分、遊戲步驟、字句；冇任何嘢變嚴。`numHands:2`、信心值 0.20／0.18／0.18、`runningMode:'VIDEO'`、`PUBLIC_GAME_WORK_INTERVAL_MS=1000/30`、`PUBLIC_CANVAS_MAX_EDGE=1600`、Level 5／6 冇平滑、Level 6 筷子 `gameType:'dwell'` 全部不變。
- 標記 → `v147-20261127-detect-box`（`CACHE_VERSION`、`LEVEL_APP_BUILD`、manifest `start_url`、`perf v147`）。
- QA hook（公開版冇）：`__qa.detectBox.*`、`__qa.subjectLock.*`、`__qa.speedDisplay.*`、`__qa.cameraProbe({model,box,frames})`（用鏡頭行真模型，回報偵測到幾多幀同位置）。
- Tests：新增 `tests/v147-detect-box-subject-lock.test.mjs`（19：偵測框預設／儲存／最窄闊度／直向唔裁剪、裁剪區同座標換算、手可去範圍、主角鎖定（太細／跳位／重新認人／冇校準時學習）、鎖定拒絕時遊戲唔計分亦唔扣分、鏡頭要求、速度顯示、濾鏡同純色、門檻同設定冇變）。因應改動更新：`level4-camera-startup`（抽出鏡頭常數，加 360×640／30 幀斷言）、`v77-responsiveness`（測試用嘅手部偵測加偵測框替身）、`v143-simple-setup`（進階設定多一張「顯示速度」卡）、`tracking-regression`（姿勢模型開關、鏡頭常數）。
- Validation：Node tests 兩組 297（294 pass／3 skip／0 fail）＋ 553（553 pass／0 fail）＝850；`tools/checkjs.sh` 11 OK；`node --check service-worker.js`；`git diff --check` clean；`./scripts/build-dist.sh` → 338 files；dist 入面冇 `__qa`。
- 瀏覽器實測（測試用鏡頭檔 640×360＋真模型，唔係自動測試）：鏡頭交出 640×360／30 幀。手喺畫面中間，全闊／預設／窄框都偵測到而且位置一樣；手喺畫面邊，全闊同預設框偵測到，窄框偵測唔到。人喺中間，三種框都偵測到；人喺畫面最邊，窄框偵測唔到，預設框只有零星極細嘅假偵測（膊頭闊度得返正常嘅二十分之一左右，過唔到 60% 規則）。校準頁：人喺框內 → 可以開始；人喺框外 →「尚未偵測」，開始掣鎖住。遊戲入面主角鎖定 130 幀全收、0 幀拒絕，綠框卡冇出現。
- QA 對照表：`ych_rehab_qa_artifacts/v147/v147-qa-contact-sheet.png`（預設綠框、收窄綠框、人喺框外、顯示速度開關、遊戲入面速度字、`?perf=1` 詳細框）。另備存：`games-score-compare-L34.jpg`／`-L5.jpg`／`-L6.jpg`（20 個遊戲「未得分／得分」畫面對照）同 `games-score-compare.md`。
- 已知／未做：
  - 未喺 HP 手提電腦、大電視、平板或者病人身上試過；測試機嘅速度數字唔代表現場。快咗幾多要等現場開「顯示速度」或者 `?perf=1` 先知。
  - 真路人被主角鎖定拒絕，只有單元測試覆蓋（測試用鏡頭檔換唔到人）。
  - 姿勢模型每幀只跟一個人：路人如果喺綠框入面而且模型揀咗佢，遊戲會停住等，唔會幫路人計分，但都唔會即刻跳返去病人。主要靠校準時收窄綠框。之後可以考慮一次睇兩個人再揀返主角。
  - 綠框只用喺橫向鏡頭畫面；直向平板唔裁剪。
  - 640×360 之下遠距離嘅手指細動作（Level 5／6）要現場對比 `?cam=hd`。
  - Level 6 插花：手揸住花而鏡頭跟丟隻手時，朵花會畫咗喺左上角（v146 已有，今次冇改，留待之後一齊處理）。
  - 字句修訂順延做 v148，《佈置聖誕樹》順延做 v149。

## 2026-11-27 v148 — 字句修訂（動詞統一、數字讀法）＋鏡頭追蹤提示＋煮蛋炒飯減次數加休息
- 治療師同病人回饋後定稿嘅字句清單（`ych_rehab_qa_artifacts/v147/v147-final-construction-checklist.md`，版本順延做 v148）。治療師指示：「注意：唔好改嚴現有動作判定門檻」。
- 字句（開局指示、遊戲入面讀出嘅句子、規則卡、糾正句）：
  - 動詞統一：握力器「揸一下，放鬆」；衣夾「捏住衣夾，攞起件衫」，其他步驟用「攞起／擺去」；三隻手指「捏起」（短提示「捏住」）；筷子維持「夾」；Level 6「停一停」改「等一等」（Level 3／4「停住」冇改）。
  - Level 3／4 開局尾句「放低隻手，再嚟下一個」；舉棍版「兩隻手揸住支棍｜一齊舉高支棍｜放低支棍，再嚟下一個」。
  - 「收牌區」→「放牌區」，「花盤」→「花瓶」，「閃燈」→「着燈」。另一條流程嘅標準句冇改。
  - 讚好句：`ENCOURAGE_PLAIN`（做得好！／手勢好準！／好穩陣！／夠晒力！／師傅級喎！／好嘢！）。
  - 連續做錯暫停畫面：一句短句，畫面字同讀出嚟一樣，讀完自動繼續。Level 5 點心（物件同蒸籠同名）講「慢慢嚟，先將糯米雞放去同款嗰籠。」；落單版筷子點心講返張單要嗰款（唔係啱啱放錯嗰款），例：「慢慢嚟，先將蝦餃放去大碟。」。公開版只有呢兩個遊戲會出呢個暫停（啤牌、麻雀、插花、Level 5 收衫、雪櫃、晾衫架各有自己嘅處理）。
  - 安全暫停標題改做「放手比較困難，先休息一陣」。
  - 英文：所有新句都加咗 `localization.js` 對應；落單／糾正句用 `enName()` 填物件名（單數／眾數）。
- 讀出次序（`/* v148-speech-core */`）：步驟指示 ＞ 糾正提示 ＞ 追蹤提示 ＞ 讚好。低優先唔會截斷高優先；讚好同追蹤提示喺步驟指示讀緊嗰陣直接唔讀；糾正提示會等（最多 5 秒），步驟句一讀完就補讀。語速：中文 0.85、有數字 0.82、英文 0.92。
- 數字讀法：`cantoSpokenNumbers()`——畫面照用阿拉伯數字，讀出用「做兩次」「第二碟」。冇用 lookbehind（舊 iPad Safari）。
- Level 6 煮蛋炒飯（握力器）：
  - 每步次數 `COOK_DIGIFLEX_NEED = [2,2,2,2,2,1,1,2,2,2,1,3]`：少 13／中 22／多 35（以前中 44）。設定頁寫「下」，病人聽到「次」。
  - 煮好一碟之後休息 20 秒（`COOK_REST_MS`，讀「煮好一碟喇，放鬆隻手，休息一陣。」），之後讀「想再煮，就揸一下。攰就休息。」，病人自己揸一下先開始下一碟（呢一下唔計數）。剩返少過 40 秒唔再開新一碟。
  - 每步一個短音效（`COOK_STEP_SOUNDS`）；第二碟開始橫額顯示「第 N 碟」。
  - 握力器點樣算「揸咗一下」完全冇改。
- Level 6 筷子點心（落單版）：每次只出一張單，上面嘅點心紙條一直顯示；上齊讀「上齊喇，多謝晒！」。
  - 紙條以前只喺另一條流程出現，今次公開版都有，所以要處理擺位：(1) 紙條量度其他提示位置嗰陣唔再計埋自己上一格位置（以前會一格一格向下跌到畫面 34% 高）；(2) 橫向時紙條闊度唔可以伸到左右兩邊點心嘅位置；(3) 橫向時中間格放唔落（上面係紙條、下面係大碟），第三款點心固定擺喺左邊點心正下方，唔再靠隨機位——部門筆電 1413×653 之前會兩款點心疊埋一齊；(4) 直向紙條縮細少少，唔掂到下面嗰行按鈕。1413×653／1180×820／1024×768／1366×768／1280×600／960×600／820×1180／768×1024 都量過：三款點心有 18px 以上間距、冇遮紙條、冇壓住大碟。筷子停留式玩法同判定冇改。
- Level 6 晾衫故事：洗衫嗰步自動進行（唔使撳掣），一轉 24 個動作。
- 鏡頭追蹤提示 T1–T9（`/* v148-tracking-prompts */` 純計算＋`/* v148-tracking-runtime */` 接駁）：
  - T1 睇唔到隻手／T2 睇唔到膊頭／T3 太近／T4 太遠／T5 試吓用返左（右）手／T6 鏡頭睇得唔清楚／T7 鏡頭重新連接緊／T8 請姑娘幫手校返個鏡頭／T9 見到喇，繼續。
  - 規則：情況連續 3 秒先出（T7 即刻）；同一句最少隔 15 秒；同一次最多讀兩句，之後只留畫面短字；由問題開始計 15 秒改出 T8；有讀過提示先會讀 T9。開局頭 5 秒、暫停、獎勵畫面、休息場景唔出。
  - 畫面：一粒黃色短字牌 `#trackChip`（撳唔到）。治療師睇完對照表之後揀咗「搬去上面」，唔可以遮住任何嘢，所以由最底中間改去最頂嗰行（`/* v148-track-chip-place */`）：
    - 橫向同按鈕同一行，盡量靠正中間，按鈕佔咗位就貼住「返回」按鈕左邊；直向喺按鈕上面嗰行。部門筆電 1413×653 係正中間。
    - 每次出現（同之後每半秒）量一次嗰行有乜嘢：按鈕、左上角數字、語言掣（DOM），加埋畫喺 canvas 嘅煮蛋炒飯步驟牌同落單版點心圖示；`trackChipFreeSlot()` 搵最近中間而又夠闊嘅空位。
    - 唔夠位：字細少少（最細 18px）；煮蛋炒飯就擺喺步驟牌正下方（嗰度係牆身）。
    - 字體由 24–36px 改做 22–26px（要同按鈕一樣高先放得入嗰行）。
    - 21 個遊戲 × iPad 橫向／直向／筆電／1024×768 逐個截圖睇過：冇遮按鈕、數字、指示牌、花名、階段牌、進度點、點心、啤牌。
  - 只係提示：唔扣分、唔計錯、唔停遊戲、唔影響揀邊隻手，亦冇改任何偵測門檻。
  - 初始值（未現場調）：手太近／太遠＝開局手掌大細嘅 2.2 倍／0.40 倍；膊頭 1.5 倍／0.6 倍；T5 要「患側檢查」開住，而且左右標籤信心 ≥0.80（另一隻手已經玩得到嗰陣 ≥0.90）；舉棍版唔會出 T5。
- 步驟指示重讀：`stepSay()` 記低最新一句，10 秒冇動作／冇進度先再讀，最多兩次；休息、暫停、有追蹤提示嗰陣唔重讀。
- 語音提示：校準頁 `#voiceWarning`——部機有語音表但冇廣東話語音，顯示「提提姑娘：呢部機搵唔到廣東話語音，指示可能會用其他語音讀出。」（英文版唔出）。
- 冇改：所有偵測同判定門檻、計分、Level 6 筷子停留式玩法、衣夾攞起／放低判斷、啤牌放錯牌收走同扣分、麻雀玩法、Level 3／4 洗衫晾衫開機步。`numHands:2`、信心值 0.20／0.18／0.18、`runningMode:"VIDEO"`、`PUBLIC_GAME_WORK_INTERVAL_MS=1000/30`、`PUBLIC_CANVAS_MAX_EDGE=1600`、Level 5／6 冇平滑、Level 6 筷子 `gameType:'dwell'` 全部不變。
- 標記 → `v148-20261127-wording`（`CACHE_VERSION`、`LEVEL_APP_BUILD`、manifest `start_url`、`perf v148`、速度顯示「速度 v148」）。儲存鍵 `fthue.detectBox.v147`／`fthue.speedDisplay.v147` 冇改（唔使病人重新設定）。
- QA hook（公開版冇）：`__qa.trackPrompt(mode,input)`、`trackPromptTick()`、`trackChipPlace()`、`trackChipFreeSlot()`、`trackChipObstacles()`、`trackPromptSnapshot()`、`trackPromptSkipGrace()`、`trackPoseCondition()`、`trackHandCondition()`、`recoveryPause()`、`level67Layout().dimsumOrder.strip`、`recoverySentence()`、`speech()`、`say()`、`stepSay()`、`voiceWarning()`、`cook.totals()`。
- Tests：新增 `tests/v148-wording-tracking.test.mjs`（29）。因應字句／次數／流程改動更新：`v69`、`v71`、`v76`、`v77`、`v78`、`v81`、`v101`、`v123`、`v129`、`v130`、`v131`、`v141`、`v142`、`v143-peg-laundry-story`、`v143-simple-setup`、`v144`、`v146`、`v147`；只改標記：`adaptive-progression`、`language-switch`、`shoulder-flexion-levels`、`tracking-regression`、`v82`、`v83`、`v102`、`v114`、`v119`、`v121`、`v122`、`v137`、`v138`、`v139`。
- Validation：Node tests 分兩組——第一組 297（294 pass／3 skip／0 fail），第二組 582（582 pass／0 fail），合共 879、0 fail；`tools/checkjs.sh` 11 個 block 全部 OK；`node --check service-worker.js localization.js` OK；`git diff --check` clean；`./scripts/build-dist.sh` → 338 files，`dist/public/index.html` 冇 `__qa`，字眼檢查只有 `localization.js`（同以前一樣）；build 之後再跑 `v114-public-no-keepsake` 同 `v148-wording-tracking`（34 pass）。Playwright 對照表喺 iPad 橫向 1180×820／直向 820×1180／筆電 1413×653／1024×768 截圖。
- QA 對照表：`ych_rehab_qa_artifacts/v148/v148-qa-contact-sheet.png`。
- 已知／未做：
  - 未喺部門平板、大電視手提電腦或者病人身上試過；追蹤提示全部用注入嘅手／姿勢資料同虛擬時鐘測試，唔係真鏡頭。
  - 「捏」「夾」喺部門裝置嘅廣東話語音讀成點，要真機聽。
  - 太近／太遠同 T5 嘅數值係初始值，現場可能出多咗或者出少咗，要收回饋再調。
  - T7（鏡頭停頓）靠真鏡頭循環，只測咗時間邏輯。
  - 校準頁握力器嗰兩句仍然係「揸實握力器（可選）／而家揸實握力器。」（治療師帶住做，今次冇改）；`level6ToolWords()` 冇改。
  - 英文版：超市故事步驟仍然只有廣東話讀出（以前已經係咁）。
  - Level 6 插花：手揸住花而鏡頭跟丟隻手時，朵花會畫咗喺左上角（v146 已有，今次冇改）。
  - 《佈置聖誕樹》順延做 v149。

## 2026-11-30 v149 — 《佈置聖誕樹》（Level 3／4、Level 5）＋故事場景跟患側＋道具放大＋「向上舉」提示
- 治療師指示：「Positive reinforcement please!! I don't wanna discourage the patient.」「Minimize unnecessary distractions」「Just one command at a time is fine.」；同埋一貫嘅「唔好改嚴現有動作判定門檻」。今次冇改任何偵測門檻、信心值、停留時間或者計分規則。
- 新遊戲《佈置聖誕樹》（`theme:'xmastree'`，圖喺 `img/xmas/`）：
  - Level 3／4：舉手一下掛一件。一棵樹 10 下（`XMAS_STAGES`：燈飾、飾物、禮物、星星），每個階段之間讀一句階段句；樹做好之後開燈、播幾秒歌、四個角色（聖誕老人、雪人、聖誕鹿、聖誕小精靈）出嚟影相，仲有時間就開新一棵（第二棵係白雪聖誕樹）。背景係黃昏維多利亞港海旁。
  - 冇黃圈、冇虛線；手上件飾物下面係 Level 5 嗰隻打開手掌。掛嘅時候鏡頭推近，掛好拉遠。
  - 只有正面回饋：同一件 15 秒都未掛到就自動掛好（`XMAS_AUTO_HANG_MS`），照樣有鈴聲、動畫同分數，唔扣分、唔講失敗；成績頁另外寫明幾多下係自動。
  - 休息：一棵樹做到一半（掛完飾物之後）讀「放低隻手抖一抖。」再停 4 秒；每玩 2 分鐘角色出嚟跳舞 30 秒（`XMAS_DANCE_EVERY_MS`／`XMAS_DANCE_MS`），讀「休息一陣，放低隻手。」。暫停嗰陣跳舞時間唔會偷偷行完。
  - 掛好之後間中有角色探頭讚一句（最低優先，唔會截斷步驟指示）。
  - Level 5：枱面出一件飾物，病人攞起擺上樹，棵樹邊度都擺得；喺樹外面放手，件飾物飄返枱面，唔扣分、唔出聲、唔講錯。15 秒未掛到一樣自動掛好。Level 5 游標同其他 Level 5 遊戲嘅做法冇改。
  - 聲音全部由程式合成，冇聲音檔：每掛一件「叮」一聲（Do Re Mi 逐下升高）；成棵樹完成播幾秒《Jingle Bells》；跳舞休息播《Jingle Bells》副歌。
  - 輕輕嘅背景音樂（治療師睇完預覽之後要求）：掛飾物期間細細聲輪流播《平安夜》同《O Christmas Tree》（音樂盒音色，樂曲屬公有領域），用音訊時鐘一小節一小節咁排；音量 `XMAS_BG_VOL=0.05`（鈴聲嘅五分一左右），有語音就收細到三成（`XMAS_BG_DUCK`）；跳舞休息、完成嗰幕、暫停、休息、完場即刻停（`gameLoop` 開頭同 `endGame`／`resetXmasStory` 都有停）。Level 3／4 同 Level 5 都有。
  - 首頁可以關呢個遊戲：`localStorage` 鍵 `fthue.xmasSeason.v149`（只係一個開／關值）。
- 故事場景跟患側（治療師臨床觀察：左患側病人喺晾衫／買餸畫面被引去內收，應該鼓勵向患側打開）：
  - 揀左患側嗰陣，「去超市買餸」「洗衫晾衫」同《佈置聖誕樹》Level 3／4 成個畫面左右調轉（`storySideFlipWanted()`／`storySideFlipBegin()`）；字、購物單、1–7 步驟條、有字嘅貨品圖同維港背景照正常方向畫（`storySideUpright`）。右患側同以前一樣。
  - Level 6 衣夾版洗衫晾衫、Level 5 聖誕樹冇調轉。
- 「向上舉」提示（治療師回饋：病人做做吓以為要打橫郁）：
  - 超市同洗衫晾衫：綠色箭嘴由中間偏健側少少開始，主要向上，打橫最多係升高嘅四成（亦唔多過畫面闊 12%）；隻手同件貨跟住箭嘴升，舉夠之後件貨先自己飛去目的地（`shopLiftCue`／`drawShopLiftArrow`／`liftPath`）。黃色光圈照舊標住目的地。
  - 聖誕樹 Level 3／4：手上件飾物喺目標下面偏健側等，差唔多直上（`xmasLiftPath`）；禮物升高之後先放落樹底。照舊冇箭嘴。
- 道具放大（治療師要求；部門 HP 電腦 1413×653 投去電視，畫面又闊又矮，所以寫實際倍數）：
  - 購物車企喺地下：攞車嗰幕闊高各約 1.8 倍、貨架嗰幕約 1.4 倍、收銀處約 1.7 倍（直向收銀處照舊）。
  - 衫籃：洗衫同摺衫嗰幕約 1.6 倍（洗衫嗰個擺近中間）、晾衫／收衫嗰幕約 1.4 倍（竹上面啲衫細約一成）。
  - 洗衣機：成部機由頂到腳都見到，約 1.2 倍（已經頂到畫面上下）；洗衫嗰幕 1–7 步驟條讓開部機。
  - Level 6 衣夾版嘅大細同位置完全冇改（`bigLook=!isLaundryPegStoryGame()`）。
- 字句：攞住之後嘅朗讀由「攞住喇，擺去…」改成「攞住，擺去…」（`plainHeldSpeech()`，`localization.js` 對應 8 句）。
- 版本：`CACHE_VERSION = "fthue-rehab-v149-20261130-xmas-tree"`、`LEVEL_APP_BUILD = "v149-20261130-xmas-tree"`、manifest `start_url`、`perf v149`。
- 測試：新增 `tests/v149-christmas-tree.test.mjs`、`tests/v149-story-side-view.test.mjs`、`tests/v149-bigger-props-lift-cue.test.mjs`、`tests/v149-soft-background-music.test.mjs`；舊測試檔更新咗版本標記同幾條對應新寫法嘅檢查。
- 驗證：Node 測試兩組——第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 653 條全部通過。`tools/checkjs.sh`、`node --check service-worker.js`、`git diff --check`、`./scripts/build-dist.sh`（357 個檔案）通過；`dist/public` 冇 `__qa`。
- 畫面檢查（Playwright 截圖逐張睇過）：部門電腦 1413×653 左右患側、電視 1920×1080、iPad 直向；對照表喺 `ych_rehab_qa_artifacts/v149/`。背景音樂喺瀏覽器入面確認有排、暫停即停、繼續再播。
- 未驗證：未喺部門電腦接電視、未同病人試。背景音樂同其他聲音未用耳聽過（只核對過樂譜同排程）；音量係咪夠細、會唔會蓋過語音要現場聽。左患側調轉之後病人實際係咪向外打開，要治療師現場觀察。

## 2026-12-01 v150 — 《佈置聖誕樹》Level 6（手揸住復康夾或者手指練習器，捏住擺上樹）
- 治療師指示：「v150 做 Level 6 聖誕樹」；沿用 v149 嘅原則（只有正面回饋、一次一句指示、攞住／夾住之後唔加「啦／喇」、唔好改嚴現有動作判定門檻、鼓勵持續捏住）。今次冇改任何偵測門檻、信心值、停留時間或者計分規則。
- 網頁唔識別實體工具，亦唔量度握力或者捏力；只係用衣夾遊戲一直用緊嗰個「捏住／鬆開」手形訊號（`isLevel6RealToolTask()` 而家包括衣夾同聖誕樹）。
- 新遊戲（`LEVEL6_TASKS.xmastree`，`gameType:'pinch'`）：Level 6 選遊戲頁第一格，首頁「聖誕主題」關咗就冇（`fthue.xmasSeason.v149`，同其他 Level 一樣）。
  - 玩法同 Level 5 枱面版一樣出一件飾物，一棵樹 10 件、四個階段：捏住攞起 → 一直捏住擺上樹 → 喺樹上面停 0.4 秒自動掛好（`LEVEL6_AUTO_PLACE_MS`）；喺樹上面鬆開一樣掛好。棵樹邊度都得，冇着燈位。
  - 淨係捏住唔會當掛好：攞起之後隻手要郁過畫面短邊約 15%（`XMAS6_CARRY_FRAC`）先開始計 0.4 秒；每一件記一次，半路鬆開再捏住唔使由頭嚟。
  - 喺樹外面鬆開唔算錯：少過 0.5 秒唔理（`XMAS6_DROP_OUTSIDE_MS`），夠 0.5 秒件飾物就留喺鬆開嗰度（`xmasParked`），冇聲、唔扣分、唔講錯；再捏住佢就繼續。Level 5 照舊飄返枱面。
  - 掛好之後隻手仍然捏住：擺返去下一件上面停一停就攞起（靜止 0.3 秒／郁緊 0.9 秒，`xmas6SqueezeArm`），唔使夾硬鬆開；隻手仲喺樹上面嗰陣唔會攞。
  - 15 秒未掛到自動掛好（照舊）；鏡頭跟丟隻手嗰陣件飾物留喺手上，唔會亂掛。
- 休息：每個階段做完都讀「放鬆隻手，休息一陣。」再靜 5 秒（`XMAS6_REST_SAY_MS`／`XMAS6_REST_MS`）；最後一個階段喺「聖誕樹佈置好喇，聖誕快樂！」後面接住讀，對白框亦轉做「放鬆隻手，休息一陣」（`restAtMs`／`restText`）。每 2 分鐘跳舞休息嗰句喺 Level 6 讀「休息一陣，放鬆隻手。」。
- 字句（治療師之後指示：「簡化規則「攞燈飾」「掛燈飾」，如果唔係燈飾嘅話，就變做「攞…」然後就「掛…」」）：畫面同語音只得兩句——未攞起「攞燈飾／飾物／禮物／星星／大星星」，攞起之後「掛燈飾／飾物／禮物／星星／大星星」（`xmas6BannerText`、`xmas6HangSay`）；擺到樹上面唔再有第三句，掛好之後照舊「掛好喇！」（禮物「放好喇！」）。語音：每個階段開頭讀一次「攞…。」，每次攞起讀一次「掛…」。規則頁改為兩行「攞燈飾」「掛燈飾」。`XMAS6_SAY_WAIT_AFTER_MS` 已刪。Level 5 聖誕樹字句、選遊戲頁卡片說明同校準頁字句冇改。校準頁：「患手揸住復康夾或者手指練習器入鏡。慢慢鬆開、捏住幾次。」（`level6ToolWords()` 新增 xmastree）。`localization.js` 加咗對應英文。
- Level 5 聖誕樹字句跟住簡化（治療師對「Level 5 聖誕樹要唔要跟住簡化做「攞…／掛…」？」答「Ok」）：畫面未攞起「攞燈飾／飾物／禮物／星星／大星星」，攞起之後「掛…」；Level 5 要打開隻手先掛到，所以到咗棵樹嗰句係「打開隻手，掛…」（以前淨係「打開隻手」；Level 5 件飾物一離開枱面就算到咗棵樹，所以攞起之後幾乎即刻見到呢句；`xmas5BannerText` 共用 `xmas6BannerText`）。每個階段開頭讀「攞…。」（以前「揸拳頭，攞起…。」）；每件飾物嘅語音同 v149 一樣冇多冇少：隻手掂到飾物仲未揸拳讀「揸拳頭」，到咗棵樹讀「打開隻手」（無頭瀏覽器逐句錄過）。`publicPatientVoicePhrase('raise')` 喺聖誕樹改為回「掛…」，Level 6 用緊；Level 5 聖誕樹冇目標格，呢句一向唔會讀。規則頁由三句改做兩句「揸拳頭，攞燈飾」「打開隻手，掛燈飾」。淨係改字：Level 5 嘅攞起、放手、飄返枱面、15 秒自動掛好、休息、完成全部冇變。選遊戲頁張卡嘅說明未改（等治療師決定）。
- 冇改：Level 3／4 聖誕樹、Level 5 聖誕樹嘅玩法同判定、衣夾遊戲邏輯、筷子 `gameType:'dwell'`、`PREP_OPEN_MS`／`GRASP_HOLD_MS`／`DROP_DWELL_MS`／`CONTACT_GRACE_MS`、`numHands:2`、信心值 0.20／0.18／0.18、`runningMode:"VIDEO"`、`PUBLIC_GAME_WORK_INTERVAL_MS=1000/30`、`PUBLIC_CANVAS_MAX_EDGE=1600`、Level 5／6 冇平滑。冇新圖、冇新聲音檔、冇新儲存鍵。
- 讚好人聲（治療師指示：「啲讚賞嘅聲音要興奮啲，同埋唔一定係女人，都可以係男人聲替換」）：裝置自己把廣東話聲多數只得女聲，所以 13 句短讚好（`PRAISE_VOICE_LINES`：做得好！、手勢好準！、好穩陣！、夠晒力！、師傅級喎！、好嘢！、好靚呀！、繼續加油！、啱晒位！、嘩，越嚟越靚喎！、好有聖誕氣氛呀！、好多禮物呀，多謝你！、聖誕快樂！）改用預先整好嘅人聲音檔 `audio/praise/{m,f}_00..12.mp3`（24 個，合共約 255 KB，單聲道 24 kHz；電腦合成人聲，唔係真人把聲）。
  - 治療師聽完試聽之後指示：「唔要男人「夠晒力」」「都唔要大師級」→ 男聲嘅「夠晒力！」同「師傅級喎！」兩個音檔已刪（`PRAISE_VOICE_SKIP`），呢兩句一定由女聲讀，網頁唔會去攞嗰兩個檔案；句子本身同女聲版本保留。因為呢兩句喺日常讚好次序入面相連，會有連續兩三句女聲。
  - 男女輪流，由男聲開始（`praiseVoice.turn`）；聖誕老人出場嗰句一定男聲（`xmasPraiseOpts`），唔佔一次輪流。所有遊戲嘅短讚好（`rewardSmall` → `nextEncourage()`）都行同一條路。
  - 經已解鎖嘅 AudioContext 播（同「好波」歡呼聲一樣 `fetch` 同源檔案＋`decodeAudioData`）；校準頁開始嗰陣預先載入。播緊嗰陣照樣記入 `speechNow`，所以「步驟指示 ＞ 糾正 ＞ 追蹤 ＞ 讚好」次序同背景音樂收細照舊；有新一句讀得出就即刻停咗段人聲；離開遊戲亦會停。
  - 後備：音檔未載入、聲音未解鎖、英文版、或者係長句（例如「完成一輪。做得好！」）就照舊用裝置把聲讀，音調 1.25、速度 0.95（英文 1.0），聽落開心啲；步驟指示嘅音調同速度冇變。載入失敗兩次就唔再試（`PRAISE_VOICE_LOAD_TRIES`）。
  - 音檔製作：兩把聲各讀一次 13 句，切開、每句頭尾留白（頭 0.13 秒、尾 0.16 秒，避免第一個音被切走）、兩把聲校到同一響度（約 −16.5 LUFS）、峰值限喺 −1 dB。男聲「做得好！」同「夠晒力！」重新整過（第一版分別係頭一個音被切、同埋讀成「夠犀利」）。內容用語音辨識工具盲測核對過（廣東話、句子啱、冇切頭切尾）；冇人親耳聽過。
  - 真瀏覽器檢查（本機 http 伺服器＋Chromium）：24 段全部載入同解碼到；連續三句係 男→女→男，期間裝置把聲冇出聲；步驟指示一嚟即停人聲；步驟指示讀緊嗰陣讚好唔出聲。
  - 離線：`audio/praise/` 跟 `audio/` 一齊入 `dist/public`，24 個檔案都喺 `offline-assets.js`。冇新網絡目的地、冇新權限、冇新儲存。
- 版本：`CACHE_VERSION = "fthue-rehab-v150-20261201-level6-tree"`、`LEVEL_APP_BUILD = "v150-20261201-level6-tree"`、manifest `start_url`、`perf v150`。
- 測試：新增 `tests/v150-level6-christmas-tree.test.mjs`（13，字句部分已改為新兩句）；新增 `tests/v150-praise-voices.test.mjs`（8）。`tests/v70-tool-pinch.test.mjs` 一條原始碼檢查改為接受兩個「手揸工具」任務；`tests/level67-interactions.test.mjs` Level 6 遊戲次序檢查改為「聖誕主題開住嗰陣前面多一格」；其餘舊測試檔只改版本標記。
- 驗證：Node 測試兩組——第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 674 條全部通過。`tools/checkjs.sh`、`node --check service-worker.js localization.js`、`git diff --check`、`./scripts/build-dist.sh`（381 個檔案）通過；`dist/public` 冇 `__qa`。
- 畫面檢查（Playwright 截圖逐張睇過，手部資料全部係注入）：部門電腦 1413×653 左右患側、電視 1600×900、平板橫向同直向、英文、選遊戲頁、規則頁、校準頁；對照表喺 `ych_rehab_qa_artifacts/v150/`。
- 未驗證：未用真鏡頭、真復康夾或者手指練習器試過，未喺病房平板、部門電腦接電視或者病人身上試。工具遮住手指嗰陣「捏住／鬆開」讀得穩唔穩要現場睇；15%、0.4 秒、0.5 秒係初始值。聲音同語音未用耳聽過。
- 已知（冇改）：連續 15 下成功之後，第二棵樹期間會出「治療師參考」卡（所有遊戲一樣）；首頁 Level 6 卡仍然寫「六個功能活動」，冇列出季節性嘅聖誕樹；平板直向階段完結嗰陣角色遮住棵樹一大部分（同 Level 5 一樣）；平板直向喺左上角鬆開，件飾物會同頂部指示牌疊埋少少。

## 2026-12-03 v151 — Level 5 隻手圖案唔再喺手掌同拳頭之間不停切換
- 治療師回報：「今日Level 5嘅所有遊戲都唔知點解會手掌同拳頭之間不停切換閃爍，可唔可以唔好咁樣，因為搞到我個病人頭暈」。一貫指示照舊：唔好改嚴現有動作判定門檻、只有正面回饋。
- 原因（本機用注入嘅手部資料重現到，唔係 v149／v150 改動引起）：`computeGraspScore()` 有兩條各自都合理嘅規則——「兩隻手指屈咗就當揸住」（指尖比率 ≤ 1.58）同「兩隻主要手指打開咗就當放手」（≥ 1.62）。隻手半開半合嗰陣（例如只屈拇指同食指、或者拇指收埋加尾指屈住），兩條規則同一幀都成立：未揸住就判「揸住」，揸住咗又判「放手」，每 180 毫秒確認一次就調轉一次，所以隻手完全唔郁，圖案都每秒轉 4 次左右。有個人校準嗰陣仲多一種：輕輕揸（分數過咗個人門檻）但手指睇落仍然算直，一樣互相推翻。呢兩條規則分別係 2026-08-16 同 2026-09-07 嘅版本已經有。
  - 底層遊戲狀態一樣跟住轉，不過每次「放手」只維持約 0.2 秒，未夠 `DROP_DWELL_MS`（220 毫秒），喺雪櫃遊戲行過一次「攞起 → 半路停 3 秒 → 擺入雪櫃」，修正前件嘢冇跌（停嗰 3 秒圖案轉咗 14 至 15 次），修正後一次都冇轉，兩次都照樣得分。
- 修正（`/* level5SteadyHand */`，只限呢條流程嘅 Level 5 握拳類遊戲；握力器任務同另一條流程完全冇行呢段）：
  - 兩條規則、1.58／1.62、個人門檻算法（0.45／0.20）、180 毫秒確認、`PREP_OPEN_MS`／`GRASP_HOLD_MS`／`DROP_DWELL_MS`／`CONTACT_GRACE_MS` 全部冇改。兩條規則冇衝突嗰陣，答案同以前一模一樣。
  - 只喺兩條規則同時成立（互相推翻）嗰陣，維持而家嘅狀態，直至隻手真係郁咗：打開緊 → 有一隻手指新屈落去（≤ 1.58，而且比呢個狀態開始以嚟最直嗰陣屈多咗 0.05）就當揸住；揸緊 → 有一隻主要手指新打開（≥ 1.62，而且比最屈嗰陣直多咗 0.05）就當放手。有個人校準而衝突係由分數引起嗰陣，分數郁咗（最多 0.04，唔大過個人入／出門檻之差）一樣算。
  - 「呢個狀態開始以嚟」用慢慢平均過嘅數值記（`STEADY_SMOOTH`），所以單一幀雜訊唔會推郁個參考位。
  - 一開始就見到半開半合嘅手形，當做打開（隻手本身習慣半屈嘅病人，唔使先完全打開；屈多一隻手指就攞到，放返原位就放低）。
  - 鏡頭短暫跟丟（狀態被清零）之後再見返同一個手形，會照返之前揸住嘅狀態讀，唔會因為跟丟就變咗放手；隔 1.5 秒以上冇手先當全新開始。新一局同重新校準會清記憶。
- 冇改：其他 Level、Level 6 所有遊戲、衣夾／筷子／握力器判定、信心值 0.20／0.18／0.18、`numHands:2`、`runningMode:"VIDEO"`、`PUBLIC_GAME_WORK_INTERVAL_MS=1000/30`、`PUBLIC_CANVAS_MAX_EDGE=1600`、Level 5／6 冇平滑（游標位置冇加平滑、冇加延遲）。冇新圖、冇新聲音檔、冇新網絡目的地、冇新儲存。
- 版本：`CACHE_VERSION = "fthue-rehab-v151-20261203-steady-hand"`、`LEVEL_APP_BUILD = "v151-20261203-steady-hand"`、manifest `start_url`、`perf v151`。
- 測試：新增 `tests/v151-level5-steady-hand-picture.test.mjs`（14；行足「手部點 → 手形判讀 → 遊戲一幀」成條路。修正前 9 條行為測試全部失敗，修正後全部通過）：靜止嘅手（五種手形）3 秒內圖案最多轉一次；屈兩隻手指照樣攞到、揸住期間唔轉、打開照樣放低；細細嘅合同開（1.55 ↔ 1.62）照樣得，而且第二次一樣得；其他手指仍然屈住、只打開一隻都放到；休息手形半屈當打開；3 秒慢慢合／慢慢開各只轉一次；手指輕微震（±0.03）20 秒內最多轉兩次（修正前 85 次）；鏡頭跟丟 1 秒之後同一個揸法認得返；個人校準下輕輕揸（手指仍然算直）揸得穩；門檻同時間常數原文未變；範圍只限 Level 5。`__qa.gestureProbe.grasp` 單次探針改為企喺「明顯打開」（previous=false）或者「明顯拳頭」（previous=true）嘅手上面先判，兩條舊測試（`level5-tracking`）原封不動通過。其餘舊測試檔只改版本標記。
- 對比（同一批隨機手形，修正前／後各行一次，注入資料）：150 個隨機手形由打開嘅手轉過去、150 個由拳頭轉過去——冇校準：修正前 52 個會不停轉（最多 2.5 秒 10 次），修正後 0 個；有校準：修正前 72 個，修正後 0 個。「以前有反應而家冇反應」0 個；以前本身穩定嘅情況，最後狀態全部一樣。40 個手形加 ±0.03 震動各 9 秒：冇校準 552 次 → 4 次；有校準 742 次 → 1 次。
- 七個 Level 5 遊戲逐個行過（雪櫃收納、茶樓飲茶、衣物分類、插花、啤牌、麻雀、佈置聖誕樹；屈拇指同食指靜止 5 秒，數畫面實際畫出嚟嘅隻手圖案）：修正前每個遊戲轉 21 次，修正後每個只轉 1 次（由手掌變拳頭嗰一下）。
- 驗證：Node 測試兩組——第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 688 條全部通過（其中一條要讀 `dist/public`，重建之後通過）。`tools/checkjs.sh`、`node --check service-worker.js localization.js`、`git diff --check`、`./scripts/build-dist.sh`（381 個檔案）通過；`dist/public` 冇 `__qa`，修正已經喺 `dist/public/index.html` 入面。
- 對照表：`ych_rehab_qa_artifacts/v151/v151-qa-level5-steady-hand.jpg`（修正前／後各 12 格，每格相隔 0.2 秒）。
- 未驗證：全部係注入嘅手部資料，未用真鏡頭、真病人嘅手、病房平板或者部門電腦試。真鏡頭嘅雜訊可能同模擬嘅 ±0.03 唔同。12 月 3 日病房見到嘅閃動係咪就係呢個原因，喺呢度證實唔到——同描述吻合，亦係搵到嘅唯一原因，但唔排除仲有其他原因（例如當日病人隻手嘅姿勢、用邊部機）。

## 2026-12-04 v152 — Level 5「洗衫晾衫」、同色衫籃計啱顏色、插花花大咗花盆矮咗
- 治療師要求（12 月 4 日，三項）：(A) 將 Level 6 嘅洗衫晾衫加入 Level 5 洗衫遊戲，但用 Level 5 嘅做法——揸拳攞起、打開隻手放低；(B) 同色衫籃：藍色襪已經掂到藍籃，遊戲仲當佢掂緊紅籃；(C) Level 5／6 插花：常用嘅花擺中間、橙色花擺兩邊，花要高啲大啲，花盆佔咗畫面三分一太多，要留多啲位畀下面啲花，等鏡頭容易啲睇到隻手。一貫指示照舊：唔改嚴判定、只有正面回饋、一次一個指示。
- B 原因（本機重現到）：唔係圖片冇裁好。件衫擺喺兩個籃中間嗰陣，佢個圓同時掂到兩個籃嘅範圍（範圍係籃闊 ×1.1、籃高 ×1.2，兩個籃嘅範圍幾乎貼住）；`carrier.poll` 一向只攞清單入面第一個掂到嘅籃，而清單次序固定係紅、藍、黃、綠，所以一定判咗做紅籃。平板橫向／直向行過：藍色襪擺喺紅籃去藍籃 60% 嘅位置，修正前計錯（交叉），修正後計啱。
- B 修正：`laundryZonesOwnBasketFirst()`——手上件衫掂到自己顏色個籃，就計嗰個籃；其他情況（冇掂到自己顏色個籃、手上冇衫、另一條流程）同以前一模一樣。籃嘅範圍大細冇改，冇任何以前計啱而家計錯嘅情況。
- C 改動（只限呢條流程嘅 Level 5／6 病人畫面；另一個版面同 Level 3／4 冇改）：
  - 花大咗：`min(gap*1.25, 230)`（以前 `min(gap*1.04, 180)`）。部門電腦 161 → 193、平板橫向 177 → 213、平板直向 147 → 204、電視 180 → 227 像素。八款定六款嘅決定同以前一樣。
  - 次序：`FLOWERS_PATIENT_ORDER`——橙玫瑰、黃菊花、紅玫瑰、百合、蘭花、粉玫瑰、雛菊、橙菊花（橙色兩款喺兩邊；百合、蘭花正中）。平板橫向只擺到六款，就唔顯示兩邊嗰兩款橙色。直向兩行：上行（近花盆）黃菊花、百合、蘭花、雛菊。`FLOWER_KINDS` 本身次序冇改。（治療師睇完第一版對照表之後要求百合同雛菊對調位置，已照改。）
  - 花盆矮咗：佔畫面高度 25% → 15%（直向 14%），貼住花盤上面；長花盆用三段砌（左端、中間圖案重複、右端），唔會壓扁圖案。
  - 花盤向上移（部門電腦 545 → 490），花同花名唔再貼住畫面底邊。
  - 放低範圍：由花盆底一直去到以前嘅頂（部門電腦 134 → 201 像素高）。手上枝花嘅判定半徑改細（`heldR`），所以頂嗰邊另外補返，四種畫面量過：最高可以放低嘅位置冇降低；由花嗰度舉上去放低所需嘅高度冇增加（部門電腦 93 對 101、平板橫向 102 對 157、平板直向上行 99 對 171／下行 348 對 350、電視 108 對 188 像素）。
  - 插咗入盆嘅花：花莖插深啲、大細有上限，花頭唔會比以前畀畫面頂切走得多。
- A 改動：
  - 設定頁「進階設定（治療師用）」加「洗衫玩法」卡（只喺 Level 5＋衣物分類先見到）：「同色衫籃（預設）」／「洗衫晾衫」。預設冇變。
  - 揀咗「洗衫晾衫」：用返 Level 6 嗰個場景（入洗衣機 → 洗衫 → 晾衫 → 晒乾 → 收衫 → 摺衫 → 入衣櫃，一轉 24 下），但攞同放用 Level 5 原本嘅判定——隻手去到件衫揸拳頭就攞起，揸住移去着燈嗰度，打開隻手就放低。冇「到位停住自動放低」。
  - 喺第二度打開隻手：件衫返去原位，再揸一次就得（冇扣分、冇交叉、冇錯誤聲；只記 `backs` 畀測試用）。
  - 開局指示三句：「揸拳頭，攞起件衫」「擺去着燈嗰度」「打開隻手，放低」。遊戲中每次只講一句（「揸拳頭」／「打開隻手」），冇「等一等」。規則頁同成績頁標題顯示「洗衫晾衫」。
  - Level 6 衣夾版、Level 3／4 舉手版冇改（`isLaundryPegStoryGame` 原文未動；共用位改問 `isLaundryCarryStoryGame()`＝衣夾版或者 Level 5 版）。Level 5 攞放嗰段寫喺場景區塊外面（`laundryStory5Carry`），場景區塊照舊冇手部接觸判定。
- 洗衫晾衫排位改為鼓勵膊頭外展（治療師 12 月 4 日晚補充：右患側應該由畫面中間（可以偏左少少）攞起，向右邊擺；左患側相反）。只限攞住件衫行嘅兩個版本——Level 5 揸拳頭版同 Level 6 衣夾版（`isLaundryCarryStoryGame()`）；Level 3／4 舉手版排位冇改。
  - 以右患側計（佔畫面闊度）：入機——衫籃 0.40 → 洗衣機 0.86；洗完之後洗衣機自己滑去 0.47、衫籃滑去 0.86，攞出嚟都係向右；晾衫——衫籃 0.36，竹上四個位擠去 0.45–0.87；晒乾期間衫籃滑去 0.86，收衫向右；摺衫——衫籃 0.36 → 枱 0.61；入櫃——枱 0.61 → 衣櫃 0.83–0.90。冇一步要向健側嗰邊攞返轉頭（最多退 0.01）。
  - 平板直向畫面窄：入機 0.33 → 0.72、攞出嚟 0.39 → 0.78、收衫 → 0.82、入櫃 0.34 → 0.68 仍然向患側；晾衫同摺衫主要係向上／向前，橫向移動好少。
  - 左患側：成個場景左右調轉（`laundryCarryFlip()`），字同下面 1–7 步驟條保持正向；攞起／放低位置係右患側嘅鏡像，大細一樣。以前呢兩個版本左患側畫面冇調轉。
  - 竹上面嘅位擠埋咗，但攞起／放低範圍同手上件衫大細用返原本嘅闊度（`rw`），冇細咗。判定門檻、時間、放手規則全部冇改。
  - 新函數：`laundryCarryView()`（洗衣機／衫籃幾時滑過去）、`laundryOutwardLayout()`、`laundryOutwardApply()`、`laundryCarryFlip()`、`laundryCarryScreenPts()`。`laundryStoryGeometry` 原本嗰段原文未動，攞住件衫行嘅版本先喺最後套用新排位。
- Level 5 紅圈自動準備（治療師 12 月 4 日晚：「immediately make the red circle ready (same logic as level 6) always ready, even after patient rests for a bit or even when the tracker can't sense the hand」「Automatically make the red circle ready」）。只限 Level 5 有紅圈嘅遊戲（啤牌、麻雀、同色衫籃、洗衫晾衫、插花），`level5ReadyAlwaysEnabled()` = 公開流程 + Level 5 + 揸拳頭模式。
  - 以前點解「未準備好」：要鏡頭見到隻手打開一陣先算準備好；鏡頭一跟唔到隻手就由頭嚟過；放低之後要隻手連續打開 0.65 秒先可以再攞。隻手一入鏡已經揸住、或者休息完縮埋隻手嘅病人，紅圈一直唔出，攞唔起嘢。
  - 而家：紅圈一見到隻手就有（`level5ReadyRingAlways()`，手上冇嘢嗰陣）。揸住拳頭停喺件嘢上面就攞起，唔使先打開（`level5RestingFistPoll`，同 Level 6 一樣：隻手定 0.3 秒，震嘅手 0.9 秒，之後照舊 90 毫秒揸實）。拳頭圖案要掂到件嘢本身（件嘢半徑 + 30，`LEVEL5_RESTING_FIST_REACH`），所以隻手擱喺花盆旁邊唔會攞起一枝冇伸手去攞嘅花；快快經過都唔會攞起。
  - 放低之後：隻手打開 0.65 秒照舊即刻可以再攞；就算隻手即刻縮返埋，最多 1.2 秒（`PUBLIC_LEVEL5_POST_RELEASE_MAX_MS`）紅圈都會自己返嚟。鏡頭跟唔到隻手再見返，唔使重新準備。
  - 冇改：先打開再揸實嗰個攞法（連佢嘅闊鬆範圍）照舊用得；放低仍然要打開隻手；打開隻手擱喺件嘢上面唔會自己攞起；已經放好嘅花要打開隻手先可以再郁；鏡頭睇唔到隻手嗰陣唔畫紅圈。點心、雪櫃、佈置聖誕樹（Level 5）本身冇紅圈（`updateGraspLogic`），今次冇改。Level 6 函數、另一條流程冇改。
- 冇改：判定門檻（1.58／1.62）、信心值 0.20／0.18／0.18、`numHands:2`、`runningMode:"VIDEO"`、`PUBLIC_GAME_WORK_INTERVAL_MS=1000/30`、`PUBLIC_CANVAS_MAX_EDGE=1600`、`PREP_OPEN_MS`／`GRASP_HOLD_MS`／`DROP_DWELL_MS`／`CONTACT_GRACE_MS`、v151 `level5SteadyHand` 區塊、筷子、衣夾、握力器。冇新圖、冇新聲音檔、冇新權限、冇新儲存。
- 版本：`CACHE_VERSION = "fthue-rehab-v152-20261204-laundry5-story-flowers"`、`LEVEL_APP_BUILD = "v152-20261204-laundry5-story-flowers"`、manifest `start_url`、`perf v152`。
- 測試：新增 `tests/v152-laundry5-story-flowers-baskets.test.mjs`（19，包括紅圈自動準備四條：原文檢查、同色衫籃同洗衫晾衫行為（隻手一入鏡揸住都有紅圈、快快經過唔攞、停一陣攞起、揸住唔會放低、打開放低、縮埋隻手紅圈自己返嚟、鏡頭跟唔到兩秒再見返照攞、打開隻手擱三秒唔攞）、啤牌同麻雀、插花三種畫面（擱喺花盆邊唔攞、擱喺花上面攞起、放好嘅花唔會再被攞起）；外展排位三條：四種畫面每一步由中間攞起向患側擺、左患側係鏡像兼 Level 6 同一排位、Level 3／4 排位冇改）：衫籃自己顏色優先（另一條流程同手上冇衫照舊）、平板橫向／直向行為測試；花次序、花大細、花盆高度、放低範圍同舉高距離四種畫面 × Level 5／6 逐項同 v151 量到嘅數字比；Level 5 八款花逐款攞起放入盆；洗衫玩法卡只喺 Level 5 洗衫出現、預設同色衫籃、Level 6 冇受影響；成轉 24 下（打開隻手唔會自己攞起、揸住唔會自己放低、放錯位只係返原位）。舊測試更新：寫死咗舊花尺寸／花盆高度嘅 v76、v77、v123；寫死咗 `isLaundryPegStoryGame()` 嘅 v139、v141、v143、v149；v146、v148 測試沙盒補返新函數；其餘只改版本標記。
- 驗證：Node 測試兩組——第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 707 條全部通過（加咗紅圈自動準備之後重跑）。`tools/checkjs.sh`、`node --check service-worker.js localization.js`、`git diff --check`、`./scripts/build-dist.sh`（381 個檔案）全部通過；`dist/public` 冇 `__qa`；字眼檢查只有 `dist/public/localization.js` 一個檔案（一向如此）。
- 對照表：`ych_rehab_qa_artifacts/v152/v152-qa-1-baskets-flowers.jpg`、`v152-qa-2-level5-laundry-story.jpg`、`v152-qa-4-level5-ready-ring.jpg`（紅圈自動準備，以前／而家）、`v152-qa-3-laundry-outward.jpg`（外展排位：Level 5／6、右／左患側、部門電腦／平板橫向／平板直向各行一轉，24 下、240 分、錯誤 0）。
- 未驗證：全部係模擬手部位置，未用真鏡頭、真病人嘅手、病房平板、部門電腦或者電視試。花盆矮咗、花盤升高之後，病房見到嘅感應問題係咪解決，喺呢度證實唔到。花嘅圖本身只有 100–200 像素闊，放大之後會矇啲。遊戲冇叫「杜鵑」「牡丹」嘅圖，暫時當紅玫瑰、粉玫瑰擺喺中間兩款旁邊，要同治療師確認。紅圈自動準備之後，揸住拳頭擱喺件嘢上面約半秒就會攞起——病房入面病人休息嗰陣隻手啱啱擱喺件嘢上面會唔會攞錯，要現場睇。「洗衫玩法」卡冇英文（同旁邊幾張進階卡一樣）；揀咗之後重新開網頁會返返去預設。

## 2026-12-04 v153 — Level 5／6 點心加「茶樓」玩法（邊個想食就送畀邊個）
- 治療師要求（12 月 4 日晚）：「Level 5 and 6 dimsum game too: should add one is the restaurant game (the background should use level 3 and 4 dimsum game, but change to level 5 and 6 logistics respectively - level 5 grasp and release the dimsum to the person that wants that dimsum, and level 6 use chopsticks to pick up the dimsum to the person who wants to eat that dimsum)」。
- 設定頁「進階設定（治療師用）」加「點心玩法」卡（只喺 Level 5＋點心、Level 6＋筷子點心先見到）：「原本玩法（預設）」／「茶樓」。預設冇變；同一個設定兩個 Level 共用；冇儲存，重新開網頁返預設（同旁邊幾張卡一樣）。揀咗「茶樓」，Level 6 嘅「難度」卡收埋。
- 茶樓玩法（`advCurrent='tea_serve'`）：
  - 畫面用返 Level 3／4「茶樓飲茶」嘅房、圓枱、四位屋企人（婆婆、公公、媽媽、弟弟）同點心紙。v145 嗰段程式只係讀（`yumChaGeometry`、畫圖同點心清單），原文冇改。
  - 一次一張單：上面一句「婆婆想食蝦餃」（開頭讀一次），婆婆心口有嗰款點心嘅圖；枱上三籠，要攞嗰籠有光圈，另外兩籠淡啲。屋企人輪流落單。
  - Level 5：隻手去到嗰籠揸拳頭就攞起，揸住移去想食嗰位，打開隻手就放低。提示每次一句：「攞蝦餃」→「揸拳頭」→「擺去婆婆度」→「打開隻手」。
  - Level 6：筷子尖指住嗰籠等一等就夾起，夾去想食嗰位等一等就放低（`gameType` 仍然係 `dwell`）。提示：「筷子尖指住蝦餃」→「等一等」→「夾去婆婆度」→「等一等」。
  - 送到：加 10 分、叮一聲、點心紙打剔、嗰位講一句多謝之類，跟住輪到下一位。送滿六籠：「食飽喇，埋單！」有掌聲，之後自己開新一枱。
  - Level 5 喺第二度打開隻手：點心靜靜返去原位，再攞一次就得（冇扣分、冇交叉、冇錯誤聲；只記 `backs` 畀測試用）。Level 6 停喺第二個人面前：冇反應，點心仲喺筷子度。
  - 收貨範圍係想食嗰位成個人連面前個位（部門電腦約 256×260 像素）。
  - 橫向畫面成張枱升高少少（`TEA_SERVE_LIFT = 0.88`）：要攞嘅點心最低去到畫面高度 85%（部門電腦 0.851、平板橫向 0.844），直向 0.693，唔貼住畫面最底。直向畫面點心紙向右讓開左下角時間牌。
  - 開局指示：Level 5「睇邊個想食乜」「揸拳頭，攞起點心」「擺去佢度，打開隻手」；Level 6「睇邊個想食乜」「筷子尖指住點心，等一等」「夾去佢度，等一等」。成績頁多一行「茶樓：今次送咗 N 籠點心畀屋企人」。新句子有英文（`localization.js` 加五條；單同提示用 `dealText`）。
- 攞起同放低用返啤牌／麻雀嗰個 `picker.poll`，茶樓嗰段冇自己嘅時間或者手形規則（測試有檢查）。判定門檻（1.58／1.62）、信心值 0.20／0.18／0.18、`numHands:2`、`runningMode:"VIDEO"`、`PUBLIC_GAME_WORK_INTERVAL_MS=1000/30`、`PUBLIC_CANVAS_MAX_EDGE=1600`、`PREP_OPEN_MS`／`GRASP_HOLD_MS`／`DROP_DWELL_MS`／`CONTACT_GRACE_MS`、picker／carrier 本身、v151 `level5SteadyHand`、v152 紅圈、筷子、衣夾、握力器全部冇改。冇新圖、冇新聲音檔、冇新權限、冇新儲存。另一條流程冇改（`isDimsumServeChoice()` 喺嗰度一定係 false）。
- 新函數：`isDimsumServeChoice`、`isTeaServeGame`、`renderDimsumServeSettings`、`teaServeReset`／`NewTable`／`Setup`／`Geometry`／`Wanted`／`MemberName`／`OrderText`／`Zone`／`Deliver`／`Update`／`PromptText`／`HeldPoint`／`Render`／`SummaryText`、`drawTeaServeRing`、`drawTeaServeBubble`。`usesAdvancedThemeModule` 加一行（擺喺 v131 嗰行之前，舊測試釘住之後嗰幾行嘅次序）。
- 版本：`CACHE_VERSION = "fthue-rehab-v153-20261204-dimsum-teahouse-serve"`、`LEVEL_APP_BUILD = "v153-20261204-dimsum-teahouse-serve"`、manifest `start_url`、`perf v153`。
- 測試：新增 `tests/v153-dimsum-teahouse-serve.test.mjs`（14）：原文檢查四條（預設關、只限兩個遊戲、用返共用 picker、Level 6 仍然 `dwell`、一次一句、英文）；設定卡只喺兩個遊戲出現兼會改規則頁；唔揀就同以前一樣開局；Level 5 同 Level 6 各自喺部門電腦／平板橫向／平板直向行一枱六籠到埋單再開新枱（Level 5：打開隻手唔會攞起、揸拳頭先攞起、鏡頭睇唔到隻手唔會跌、揸住去到唔會自己放低、喺第二個人度打開返原位兼冇記錯；Level 6：經過唔夾、停住先夾、去到唔會即刻放低、停喺第二個人度冇反應）；成績頁句子同英文單；版本標記。v146／v148 開局指示測試嘅沙盒加返 `isTeaServeGame`（同網頁同一條規則）。二十七個舊測試檔嘅版本標記改做 v153。
- 驗證：Node 測試兩組——第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 721 條全部通過。`tools/checkjs.sh`、`node --check service-worker.js localization.js`、`git diff --check`、`./scripts/build-dist.sh`（381 個檔案）全部通過；`dist/public` 冇 `__qa`；字眼檢查只有 `dist/public/localization.js` 一個檔案（一向如此）。
- 對照表：`ych_rehab_qa_artifacts/v153/v153-qa-1-level5-teahouse.jpg`、`v153-qa-2-level6-teahouse.jpg`。
- 未驗證：全部係模擬手部位置，未用真鏡頭、真病人嘅手、真筷子、病房平板、部門電腦或者電視試。枱上點心嘅位置喺病房感應得好唔好，喺呢度證實唔到。每次送點心都要向上兼向側伸手（幾遠視乎邊位落單），幅度啱唔啱每位病人要治療師判斷。茶樓玩法冇跟患側排位（左、右患側畫面一樣），同 v152 洗衫晾衫唔同。「點心玩法」卡冇英文（同旁邊幾張進階卡一樣）。屋企人個名（婆婆、公公、媽媽、弟弟）同「六籠一枱」係自己定嘅，要同治療師確認。

## 2026-12-04 v153（續）— 茶樓四項修改；Level 5 全部遊戲更易玩；Level 5「去超市買餸」
- 治療師要求（12 月 4 日晚，四句茶樓＋一句 Level 5）：
  - 「The speech bubble should not cover the face of the NPC. Also for level 6 game, should only pick up one dimsum to that person (instead of the whole steam racket).」
  - 「There should be bowls in front of each person, and the screen should clearly show the dimsum on top of the bowl (of course touching the bowl, not flying dimsum) after patient use chopsticks to pick the dimsum to that NPC」
  - 「The table can occupy less space, while the family members/friends, as well as the dimsum should occupy more space and should appear larger」
  - 「There should be supermarket game for level 5 too (use the level 3 and 4 supermarket game) and use level 5 logic. Make level 5 games more easy to play (remember positive reinforcement!!!). Make the “grab” and “release” area larger, so that patient can easily able to grab and release the object on the screen. Also please make sure there should not be any frequent “swapping” (so dizzy) between clench fist and open palm, even when the tracker can’t sense, the screen should automatically show “ready to grasp” mode, so that patient can immediately grasp the object on the screen and place it to the designated place to release that object.」
- 版本標記冇再加（仍然係 v153，上一個 v153 存檔未推送）。
- 茶樓（Level 5／6）：
  - 「邊個想食乜」由上面橫額改做嗰位屋企人頭頂嘅對白框（`teaServeBubbleBox`／`drawTeaServeBubble`），唔遮塊面；送到之後嘅「好味！」「正！」都喺頭頂。測試檢查對白框唔掂到塊面。
  - 張枱矮咗，屋企人同點心大咗（`teaServeGeometry`）。部門電腦（1413×653）：蒸籠半徑 70 → 86 像素；屋企人高 215 像素；枱面由畫面高度約 49% 開始。蒸籠中心：部門電腦 76%、平板橫向 76%、平板直向 63%。
  - Level 6：每人面前有個碗（`drawTeaServeBowl`，`teaServeBowls()` 即係唔係攞放模式）。筷子只夾一件，蒸籠留喺枱面；放低之後件點心坐喺碗入面（掂住個碗），埋單時每個碗都見到夾過嘅點心。Level 6 茶樓用 12 款有單件圖嘅點心（`TEA_SERVE_PIECES`），圖喺 `img/dimsum_piece/`（12 張，共 164K），由現有蒸籠圖剪出嚟。
  - Level 5 照舊成籠送，冇碗。
- Level 5 更易玩（只限呢條流程嘅 Level 5 攞放遊戲，`level5ReadyAlwaysEnabled()`）：
  - 攞起同放低範圍放大：`LEVEL5_EASY_REACH_K = 0.09`（畫面短邊嘅 9%，`level5EasyReach()`），加喺原有範圍之上。部門電腦 = 59 像素：攞起由離件嘢中心約 318 → 377 像素；放低由目標邊約 100 → 160 像素內。幾個目標並排時，真係掂到嗰個優先；否則揀放大範圍內最近嗰個；分類遊戲只會幫手放去「啱」嗰個（`level5EasyNearestTarget`），唔會將差少少變成放錯。
  - 隻手圖案只得兩個樣：手掌＝準備好攞；拳頭＝攞住嘢（`level5SteadyPicture`／`level5Holding`）。唔再跟住手形每次開合而轉。
  - 鏡頭一時睇唔到手：圖案留喺最後見到嘅位置，保持「準備好」（`level5DrawLastSeenHand`）；之前已經準備好嘅手仍然算準備好；攞住嘢時件嘢同拳頭留喺原位。
  - 原本玩法嗰類遊戲（點心、雪櫃、衫籃）新增：拳頭停喺件嘢上面（靜止 0.3 秒，或者 0.9 秒）都會攞起（`level5BasicRestingFist`），時間同範圍同 v152 `level5RestingFistPoll` 一樣（要掂到件嘢本身，半徑＋30 像素）。快快經過唔會攞。
  - 拳頭停住自動攞起嘅範圍冇放大：試過放大，插花遊戲拳頭停喺花盆邊會無意中攞起隔籬朵花（v152 測試捉到），所以改返。放大只用喺「打開再揸拳頭」同放低。
  - 冇任何一樣變嚴：以前攞到、放到嘅做法全部照舊；判定門檻、時間、信心值冇改；Level 3／4／6 同另一條流程唔受影響（`level5EasyReach()` 喺嗰度係 0）。
- Level 5「去超市買餸」（`isShop5Game()`，`advCurrent='shop5'`）：
  - Level 5 選遊戲頁最後多一格；預設遊戲冇變。場景、故事、購物單用返 Level 3／4 嗰套，只係每一下由「舉手」改做「揸拳頭攞起 → 擺去着燈嗰度 → 打開隻手」。攞購物車同攞返環保袋只需揸拳頭。
  - 購物單長度：短單 13 次、中單 22 次、長單 28 次攞放（設定頁寫「約 N 次攞放」）。
  - 攞起咗件貨畫喺拳頭下面少少，跟住隻手走；喺第二度打開隻手，件貨靜靜返去原位（冇扣分、冇交叉、冇錯誤聲）。
  - 收銀處上面嗰句移去收銀員旁邊（直向喺心口位置），唔遮塊面；環保袋同八達通擺高咗，要攞嘅嘢最低喺畫面高度 74% 至 77%。
  - 左患側成個場景左右調轉（同 Level 3／4 一樣）。
- 舊測試更新（只係跟返新寫法，冇放寬任何臨床規則）：v76、v77、v125、v126、v138、v139、v141、v142、v149（兩個）、v152。v152 插花「拳頭停喺花盆邊唔會攞起花」維持原樣通過。
- 測試：`tests/v153-dimsum-teahouse-serve.test.mjs`（19）、新增 `tests/v153-level5-easier.test.mjs`（6）、`tests/v153-level5-supermarket.test.mjs`（5）。
- 驗證：Node 測試兩組——第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 737 條全部通過。`tools/checkjs.sh`、`node --check service-worker.js localization.js`、`git diff --check`、`./scripts/build-dist.sh`、公開版檢查（`__qa` 0；字眼檢查只有 `dist/public/localization.js`）。
- 用模擬手玩過：茶樓 Level 5／6 各七下（部門電腦）加平板橫向、直向各兩下；Level 5 超市喺部門電腦（右患側）、平板直向（左患側）、平板橫向（左患側）各一轉 13 次攞放，冇錯誤記錄，網頁冇出錯。
- 對照表：`ych_rehab_qa_artifacts/v153/v153-qa-1-level5-teahouse.jpg`、`v153-qa-2-level6-teahouse.jpg`、`v153-qa-3-level5-easier.jpg`、`v153-qa-4-level5-supermarket.jpg`。
- 未驗證：全部係模擬手部位置，未用真鏡頭、真病人嘅手、真筷子、病房平板、部門電腦或者電視試。放大咗嘅範圍喺病房會唔會令隻手經過時攞錯嘢，要睇真人玩先知。Level 5 超市收銀處架車同廚櫃嘅位置未必個個都係「向患側」。單件點心圖係剪出嚟嘅，未有新畫嘅圖。點心紙喺 Level 6 仍然寫「仲差 N 籠」。

## 2026-12-04 v153（再續）— 茶樓一次一籠、圈放大、「我想食…」；Level 5 超市每一步都要打開隻手（真八達通同真環保袋例外）
- 治療師要求（12 月 4 日深夜，五句）：
  - 「just appear one dimsum at each time is ok」
  - 「the area of the circles should be larger too, so easier to be able to grasp from the screen and easier to truly release on the screen」
  - 「it's ok, just minimize the times of shoulder adduction is ok (meaning that the shoulder abduction reps should be more than shoulder adduction reps)」
  - 「need to release a little bit for every move (otherwise it makes no sense why the objects can be eventually placed into the shopping cart/cashier table/shelf/cabinet, if the patient is still holding the fist "holding the object on the screen"), except for the "octopus card" move and "plastic bag" move (i will give the patient a real life fake octopus card and recycling bag) in front of the patient when she is playing the game.」
  - 「and no need "婆婆想食" at the beginning of the sentence, instead 直接 "我想食..." is more natural cantonese sentence and so that the size of the words inside the speech bubble can be larger too.」
- 版本標記冇再加（仍然係 v153，之前兩個 v153 存檔未推送）。
- 茶樓（Level 5／6）：
  - 枱上每次只出一籠點心（`TEA_SERVE_TRAY = 1`），擺喺場景中間；送完先出下一籠。
  - 攞起／夾起嘅範圍同畫出嚟嘅圈一樣大：`TEA_SERVE_PICK_K = 1.3`（蒸籠半徑嘅 1.3 倍）。部門電腦（1413×653）：半徑 86 → 110 像素。
  - 放低嘅圈由細圓圈改做橢圓（`teaServeRing`，`drawTeaServeRing` 多一個 `ry`）。部門電腦：闊 237、高 178 像素（上一版 Level 5 半徑 61、Level 6 半徑 74 像素）。收貨範圍（`teaServeZone`）包晒成個橢圓，左右最少各 `slotW*0.55`。
  - 新規則 `teaServeOverTray`／`TEA_SERVE_NO_ZONE`：隻手（或者筷子尖）仲喺蒸籠原本個位（離中心 ≤ 蒸籠半徑 × 0.95）嗰陣唔當送到。原因：圈大咗之後，平板橫向嘅橢圓會掂到蒸籠，唔加呢條就會「原地攞起即刻當送到」。Level 5 喺嗰度打開隻手係靜靜放返低，冇扣分。
  - 對白同讀出嚟嗰句由「婆婆想食蝦餃」改做「我想食蝦餃」（英文 "I would like …"）。對白框嘅字由 `f*0.98` 加大到 `f*1.3`（`TEA_SERVE_BUBBLE_FONT`）。對白框高咗少少，所以屋企人由 215 → 212 像素高、蒸籠半徑 86 → 85 像素（部門電腦）。攞住之後下面提示照舊「擺去婆婆度」／「夾去婆婆度」。
- Level 5「去超市買餸」：
  - 攞購物車：揸拳頭攞住，之後打開隻手（喺邊度都得）先算完成。上面嗰句由「攞架購物車」變「打開隻手」。上一版係揸拳頭就完成。
  - 八達通、遞環保袋、攞返環保袋（`SHOP5_REAL_PROPS`，`shop5RealUpdate`）：治療師會畀病人揸住真嘅卡同袋，所以呢三步唔睇手形。隻手掂到着燈嗰件就跟住走；去到着燈嗰個位停 0.2 秒（`SHOP5_REAL_ARRIVE_MS`）就完成；攞返環保袋係隻手喺個袋度停 0.5 秒（`SHOP5_REAL_STAY_MS`）。呢三步件嘢唔會跌返落去，鏡頭一時睇唔到手亦唔會。提示只講「隻手去着燈嗰度」「擺去着燈嗰度」。
  - 其餘每一步照舊：揸拳頭攞起 → 擺去着燈嗰度 → 打開隻手。
  - 設定頁購物單長度下面多一句畀治療師睇：「八達通同環保袋：可以畀病人揸住真嘅卡同袋。嗰幾下唔使揸拳頭，亦唔使打開手。」
- 向患側定向另一邊（模擬手量度，`/tmp/v153/dir.mjs`，橫向移動超過畫面闊度 4% 先計方向）：
  - 部門電腦同平板橫向（左右患側一樣）：短單 10 下向患側、1 下向另一邊；中單 19 對 1；長單 25 對 1。
  - 平板直向：短單 9 對 1（另有 1 下差唔多直上直落）；中單 18 對 1；長單 24 對 1。
  - 短單向另一邊嗰 1 下係返到屋企將豉油放上廚櫃。攞購物車同攞返環保袋冇橫向移動，唔計。版面冇改。
- 冇任何一樣變嚴：判定門檻、時間、信心值冇改；攞放範圍只有放大。唯一新增嘅限制係茶樓「仲喺蒸籠原本個位唔當送到」，同埋超市攞購物車要打開隻手（治療師要求）。
- 測試：`tests/v153-dimsum-teahouse-serve.test.mjs`（22）、`tests/v153-level5-supermarket.test.mjs`（6）。
- 驗證：Node 測試兩組——第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 741 條全部通過。`tools/checkjs.sh`、`node --check service-worker.js localization.js`、`git diff --check`、`./scripts/build-dist.sh`（393 個檔案）、公開版測試物件 0 次出現、字眼檢查只有 `dist/public/localization.js`（一向如此）。
- 用模擬手玩過：茶樓 Level 5／6 喺部門電腦、平板橫向、平板直向各七下，全部送到，冇錯誤記錄，網頁冇出錯；Level 5 超市喺部門電腦（右患側）、平板直向（右患側）、平板橫向（左患側）各一轉 13 次攞放，全部完成。
- 對照表（重新影過）：`ych_rehab_qa_artifacts/v153/v153-qa-1-level5-teahouse.jpg`、`v153-qa-2-level6-teahouse.jpg`、`v153-qa-4-level5-supermarket.jpg`；`v153-qa-3-level5-easier.jpg` 冇變。
- 未驗證：全部係模擬手部位置。未用真鏡頭、真病人嘅手、真筷子、病房平板、部門電腦或者電視試。手上揸住真八達通或者真環保袋嗰陣，鏡頭仲認唔認到隻手，未試過。八達通嗰步隻手如果本身已經喺張卡附近，會即刻當攞咗（因為唔睇手形）。

## 2026-12-05 v153（三續）— Level 6：攞起之後，喺邊度鬆手都算放低
- 治療師要求（12 月 4 日 11:49 PM，回應 Level 5 超市「喺邊度打開」）：「same for level 6 (if patient can control, of course let the patient decide where to release, but for ataxic hemiparesis or those who can't control well, then place anywhere, only need to to release is fine too) remember need positive reinforcement!1」
- 版本標記冇再加（仍然係 v153，之前三個 v153 存檔未推送）。
- 新開關 `level6ReleaseAnywhere()`：Level 6，唔包筷子（到位停住，唔睇鬆手）同煮蛋炒飯（握力器計數，冇攞放）。冇加設定，Level 6 全部病人一樣。
- 每個遊戲點改（兩個共用嘅攞放程式本身冇改，只係喺佢哋回報「喺目標外面鬆手」之後接手）：
  - 插花 `flowersUpdate`：喺花瓶外面鬆手，當係插咗入花瓶。唔再出「未放到花瓶口，請再試一次」，亦唔計錯。
  - 麻雀 `mjUpdate`：喺放牌區外面鬆手，組牌照收。
  - 啤牌 `cardsUpdate`：揀啱花色，喺放牌區外面鬆手照收。揀錯花色嘅牌照舊靜靜返去原位（冇計錯）；要去到放牌區先會當「放錯」，同以前一樣。
  - 衣夾晾衫故事版 `laundryPegUpdate`：夾住之後鬆開衣夾，件衫由隻手嗰度飛去目的地，計一下。以前半路鬆開衣夾乜都唔會發生，一定要去到目的地停 0.4 秒；呢個做法保留，邊樣先到就邊樣。
  - 衣夾晾衫舊版衫架同佈置聖誕樹（共用放低程式，`level6AnywhereTarget`）：喺目標外面鬆手，當係擺咗去啱嗰個目標。衫架「着燈」版去着燈嗰個架，「分類」版去啱嗰個架，落單版唔啱單嘅衫照舊留喺空白位。聖誕樹 `xmas5TryPlace` 喺樹外面鬆手就掛去預先揀好嗰個位，當病人自己做嘅一下（唔係自動幫手嗰種）。
- 控制得到嘅病人照舊：擺到目標先鬆手，或者喺目標停一停，一樣放低。
- 冇任何一樣變嚴：鬆手嘅判定、時間、信心值、攞起規則全部冇改。鏡頭睇唔到手（包括 1.5 秒寬限期）唔會當鬆手。
- 畫面同語音字句冇改（一次一句，冇加新提示）。放低之後嘅讚好同平時放啱一樣。
- Level 5、Level 3／4、另一條流程冇改。
- 舊測試更新：`tests/v143-peg-laundry-story.test.mjs` 嗰條「半路放鬆衣夾唔會跌」改成「半路一直夾住唔會跌、鏡頭睇唔到手唔會跌」；「半路鬆開就放低」由新測試負責。
- 測試：`tests/v153-level6-release-anywhere.test.mjs`（10）。
- 驗證：Node 測試兩組——第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 751 條全部通過。`tools/checkjs.sh`、`node --check service-worker.js localization.js`、`git diff --check`、`./scripts/build-dist.sh`（393 個檔案）通過；公開版冇測試物件；字眼檢查只有 `dist/public/localization.js`（一向如此）。
- 用模擬手玩過（部門電腦 1413×653，右患側）：六個玩法各一下——攞起、移去目標外面、鏡頭 2.3 秒睇唔到手（件嘢仲喺手度）、再見到手、鬆手 → 全部計一下，錯誤記錄 0，網頁冇出錯。另外試過衣夾故事版左患側、衫架平板直向、插花平板橫向左患側，一樣。
- 對照表：`ych_rehab_qa_artifacts/v153/v153-qa-5-level6-release-anywhere.jpg`。
- 未驗證：全部係模擬手部位置。未用真鏡頭、真病人嘅手、真衣夾、病房平板、部門電腦或者電視試。
- 要留意：衣夾故事版而家一夾住就鬆開（隻手冇郁過）都會計一下。呢個係治療師要求嘅結果（「only need to release is fine too」），已經喺回覆講明。
- 未做：筷子點心同 Level 6 茶樓冇鬆手訊號，冇改；問咗治療師使唔使「停喺邊度都當放低」。

## 2026-12-05 v153（四續）— Level 6：要有向目標方向郁過，中途鬆手先算
- 治療師要求（12 月 5 日 5:13 AM）：要偵測到隻手有向洗衣機／放牌區／聖誕樹等等嘅方向郁過，之後鬆手就算幫佢擺去嗰個位。鼓勵病人擺到真正位置先放手，不過喺中途徘徊就放手都照計分。
- 版本標記冇再加（仍然係 v153，之前四個 v153 存檔未推送）。
- 呢次只係收窄（三續）嗰條未推送嘅「喺邊度鬆手都算」規則。同正式網站 v152 比，冇任何一樣變嚴。
- 新程式（共用，喺 `level6ReleaseAnywhere()` 後面）：
  - `LEVEL6_TOWARD_FRAC = 0.06`、`LEVEL6_TOWARD_SHARE = 0.30`。
  - `level6TowardNote(key, zone)`：攞起之後每一格記低隻手離目標幾遠，只留「最近去到」嗰個數。鏡頭睇唔到手（包括寬限期）嗰陣唔記。
  - `level6MovedToward(key)`：行近咗「畫面短邊 6%」或者「路程嘅三成」，邊個少用邊個，就算有向目標郁過。用最近去到嘅位計，所以行近咗再徘徊、退返少少都仲算。
  - `level6TowardZone(item, targets)`、`xmas6TreeCentre()`：搵返件嘢嘅目標喺邊。
- 每個遊戲：
  - 插花、麻雀、啤牌：有向花瓶／放牌區郁過，喺外面鬆手就照收。冇郁過就同正式網站一樣（啤牌、麻雀返原位，冇計錯；插花照舊出「未放到花瓶口，請再試一次」）。
  - 衣夾晾衫故事版：有向目的地郁過，鬆開衣夾就放低。冇郁過，鬆開衣夾乜都唔會發生，件衫仲跟住隻手（同正式網站一樣）。所以（三續）講嗰個「一夾住就鬆開都計一下」冇咗。
  - 衣夾晾衫舊版衫架、佈置聖誕樹：有向衫架／棵樹郁過，喺外面鬆手就掛上去。冇郁過就留喺原地，冇計錯（同正式網站一樣）。
- 測試用工具：`__qa.level6ToolState().toward`、`__qa.xmasStory.onTree()`、`__qa.xmasStory.treeCentre()`（公開版冇測試物件）。
- 共用放低程式入面 `level6TowardReset()` 放喺 `releaseDwellStart = 0;` 前面，冇郁 v128／v129 嗰幾行嘅次序。
- 測試：`tests/v153-level6-release-anywhere.test.mjs` 由 10 條改寫成 16 條（每個玩法都有「有向目標郁」同「冇向目標郁」兩條）。
- 驗證：Node 測試兩組——第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 757 條全部通過。第一次跑第二組有 1 條失敗（v129 一條睇程式行次序嘅測試，因為新加嗰行 `level6TowardReset()` 插咗喺佢睇嗰兩行中間）；將嗰行搬前之後成套重跑先得呢個結果。`tools/checkjs.sh`、`node --check service-worker.js localization.js`、`git diff --check`、`./scripts/build-dist.sh`（393 個檔案）通過；公開版冇測試物件；字眼檢查只有 `dist/public/localization.js`（一向如此）。
- 用模擬手玩過（右患側；部門電腦 1413×653，聖誕樹「有向棵樹郁」用平板直向 820×1180）：六個玩法各兩下——有向目標郁再喺外面鬆手 → 全部計一下，錯誤記錄 0；向相反方向郁再鬆手 → 全部冇計，除咗插花照舊記一次錯之外錯誤記錄 0。網頁冇出錯。
- 對照表：`ych_rehab_qa_artifacts/v153/v153-qa-5-level6-release-anywhere.jpg`（重做）。
- 未驗證：全部係模擬手部位置。未用真鏡頭、真病人嘅手、真衣夾、病房平板、部門電腦或者電視試。6%／三成係第一次定嘅數，未用病人試過。
- 要留意：
  - 部門電腦畫面嘅聖誕樹，棵樹嘅範圍佔晒成個畫面上面，基本上冇「向棵樹郁咗但係喺樹外面」嘅位。呢條規則喺直向畫面先用得著。
  - 舊版衫架（一個架）個衫籃就喺衫架下面，隻手一向上郁就已經入咗衫架範圍，呢條規則好少用得著。
  - 插花冇向花瓶郁就鬆手，照舊記一次錯同讀「將枝花插入花瓶」。已經問治療師使唔使改靜。

## 2026-12-07 v154 — 一開波就玩得、刪走怪病人嘅鏡頭提示、更快跟返隻手
- 治療師要求（12 月 7 日 4:53–4:55 PM，病房用完之後）：
  - 刪走「偵測唔到」「太遠」「請定住」呢類句子。原因：一定係鏡頭／追蹤嘅問題，唔係病人嘅問題，病人見到會灰心。
  - 全部 Level 自動去到「可以玩」，唔好有等候。自動歸 0。跟手要快啲。
  - Level 3／4 嘅度數一開始就係 0°，唔好出「—」。
- 版本標記：`v154-20261207-instant-ready-no-blame`（`CACHE_VERSION`、`LEVEL_APP_BUILD`、manifest `start_url`、`perf v154`）。
- 刪走嘅句子（畫面同語音）：
  - 追蹤提示 T1–T6、T8 連翻譯、連觸發條件一齊刪：手唔見、膊頭唔見、太近、太遠、換手、請定住、請搵治療師。
  - T7「鏡頭重新連接緊，等一等。」同 T9「見到喇，繼續。」第一稿留低咗；治療師睇完話「都唔使」（12 月 7 日 5:56 PM），所以都刪埋。`TRACK_PROMPTS` 而家係空嘅，`trackPromptStep` 永遠回傳冇細牌、冇語音。鏡頭畫面停咗，程式照舊自己重新連接（`publicCameraStallWatchdog` 冇改），只係唔再話畀病人知。
  - 煮蛋炒飯右下角唔再變「請將手入鏡」，照舊顯示「揸緊 ✊／放鬆 🖐」。
  - 校準頁（病人玩嗰條流程）：「尚未偵測 · 未見到手，請將患手放入畫面」「請保持距離」「請回到原位」「請只讓患手入鏡」全部改做「鏡頭對緊…」／「鏡頭重新連接緊…」。只留一句括號提示畀治療師：可將「左右手檢查」設為「關」。
  - 校準頁「照樣開始」掣：10 秒 → 3 秒就出。
- Level 3／4（`shoulder-flexion-controller.js`，只限病人玩嗰條流程）：
  - 鏡頭第一格見到隻手臂，就當係坐姿參考兼 0°。冇咗 6 格坐姿、8 格定住嗰兩步。一開始就係「舉高」階段。
  - 度數未有畫面之前顯示 0°，手臂一時睇唔到就留住上一個數。唔再出「—」。
  - 如果第一格隻手未完全放低：之後連續 5 格都低過而家個 0°（中位數低 2° 或以上），0° 跟住落。只會跟落，唔會跟上。
  - 坐姿變咗：當新坐姿，唔暫停。身體側傾：只記低（`compensation='trunk-lean'`），唔暫停。
  - 鏡頭遲咗一格或者睇唔到手臂：次數、最高點、舉住計緊嘅時間全部留住。
  - 膊頭、手踭、另一邊膊頭嘅可見度下限：0.35 → 0.20。
- Level 5／6（`index.html`）：
  - 隻手喺另一個位再出現：等 0.4 秒 → 0.2 秒（`HAND_LOCK_REACQUIRE_MS`）。
  - 得一隻手、大細同之前唔同：等 1 秒 → 0.3 秒（`HAND_LOCK_SIZE_FORGET_LONE_MS`）。
  - 得一隻手、鏡頭話係另一邊手、但係喺原本跟緊嗰個位（`AFFECTED_HAND_TRACK_DIST` 0.16 以內）：即刻跟（以前等 1 秒）。
  - 兩隻手入鏡、冇一隻過到左右手規則：如果得一隻「唔係好肯定係另一邊」（另一隻 ≥ 0.80 肯定係另一邊），就跟嗰隻。
  - Level 6：隻手去到件嘢 0.1 秒就準備好（插花／衣夾以前 0.7 秒，啤牌／麻雀 0.3 秒）。
- 冇任何一樣變嚴：冇加門檻、冇加等候時間。信心值 0.20／0.18／0.18、`numHands:2`、`runningMode:"VIDEO"`、1000/30、1600 全部冇改。Level 5／6 維持無平滑。筷子點心維持 `gameType:'dwell'`。
- 刻意冇改：得一隻手、鏡頭好肯定係另一邊手、又唔喺原本個位 → 照舊等 1 秒（`LONE_HAND_ADMIT_MS`），費事浮標跳去病人隻好手。Level 5 攞起／放低嘅時間（0.07／0.09／0.3 秒）冇改，已經好短。
- 另一條流程完全冇改：照舊量度起始位、照舊暫停、0.35 下限、「—」、舊校準字句。有測試睇實。
- 測試捉到嘅真問題（未存檔之前已修好）：煮蛋炒飯喺見唔到手嗰陣讀 `TRACK_PROMPTS.T1`，T1 刪咗之後每一格都會出錯。而家見唔到手就照顯示嗰一步嘅字。加咗測試：六個 Level 5／6 遊戲冇手 20 秒，唔可以有任何頁面錯誤。
- 新測試：`tests/v154-instant-ready-no-blame.test.mjs`（17 條）。
- 舊測試跟新規則更新：`shoulder-flexion-levels`、`level67-interactions`、v77、v96、v98、v99、v107、v121、v136、v140、v148（追蹤提示嗰部分重寫，29 → 28 條）。
  - `level67-interactions`：「標籤唔清楚嘅手＋一隻好肯定係另一邊嘅手」而家會跟，所以「唔跟」嗰個情況改成「兩隻手都唔清楚」。衣夾「一開始已經捏實」而家會攞起（見下面）。
  - v96：同上，加多一條 v154 新規則。
  - v77：睇程式嗰行由「—」改成「另一條流程先出 —」。
- 要留意（臨床取捨，治療師可以叫我改返）：
  - Level 3／4 唔再因為身體側傾或者坐姿變咗而暫停。度數照舊對住身體條線計（見到髖位嗰陣），側傾唔會令度數自己變高，但係遊戲唔會再叫病人坐返正，要治療師自己睇住。
  - Level 3／4 個度數冇以前咁準：0° 用一格畫面定，之後仲可以跟落。如果鏡頭連續 5 格讀低咗，個 0° 會低咗，之後舉手會讀高咗。只會令目標易咗，唔會難咗。
  - 可見度下限 0.20：光線差或者遮住一半嘅手臂而家會跟，位置可能冇咁準。
  - Level 5／6：如果幫手嗰隻手標籤唔清楚，而病人另一隻手標籤好清楚，浮標有機會跟咗幫手隻手。
  - Level 6 衣夾：隻手第一次見到就已經喺件衫上面捏實（開局，或者鏡頭跟甩之後），而家會攞起件衫（0.1 秒準備 早過 0.18 秒確認捏實）。捏實咗先至行過嚟嘅手，照舊唔會自己攞起。插花確認捏實快過 0.1 秒，所以插花照舊。
- 驗證：Node 測試兩組——第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 773 條全部通過。第一次跑有 4＋2 條舊測試失敗（全部係上面講嘅新規則，已更新），另有 1 條係未重新砌 `dist`；改好之後成套重跑一次，0 失敗。`tools/checkjs.sh`、`node --check service-worker.js localization.js`、`git diff --check`、`./scripts/build-dist.sh` 全部通過。`dist` 入面 `__qa` 0 個；字眼檢查只有 `dist/public/localization.js`。
- 用模擬資料睇過（部門電腦 1413×653，右患側），以前（v153）同而家並排：
  - Level 3 開局：「—」→ 0°。鏡頭第一格見到手臂：以前仲係「—」（階段 `anchor`），而家 0°、`gameReady`、階段 `outward`。舉到 52° 之後手踭睇唔到 10 格：以前變返「—」，而家留住 52°。
  - Level 6 插花、煮蛋炒飯冇手 9 秒：以前出細牌「睇唔到隻手」同讀「鏡頭睇唔到隻手，放返入畫面中間。」，而家冇細牌、冇讀任何嘢。煮蛋炒飯右下角「請將手入鏡」→「放鬆 🖐」。
  - 校準頁撳「重新校準」：「已重設 · 請患手再次入鏡」→「已重設 · 鏡頭對緊…」。
  - 全部冇頁面錯誤。
- 對照表：`ych_rehab_qa_artifacts/v154/v154-qa-instant-ready-no-blame.jpg`。
- 未驗證：
  - 全部係模擬資料。未用真鏡頭、真病人、病房平板、部門電腦或者電視試。
  - 部門電腦上面「跟手快咗」有幾多，未知。今次刪走嘅係程式入面嘅等候。如果病人遇到嘅延遲係部機每秒格數低，呢次改動幫唔到，要睇 `?perf=1` 個讀數先知。
  - 第一格定 0°：未試過病人開局時隻手擺喺枱面或者枕頭上面。
  - 校準頁鏡頭開咗之後嗰幾句（「鏡頭對緊…」「鏡頭重新連接緊…」）只係用程式檢查同直接叫 `calibNotDetectedText` 試過，冇真鏡頭畫面。
- 未做：Level 5 冇手嗰陣本身冇細牌（模擬入面 v153 都冇出），所以冇前後對照圖。
- 補充（刪埋 T7／T9 之後）：`tests/v148-wording-tracking.test.mjs` 追蹤提示部分再改（28 → 26 條），`tests/v154-instant-ready-no-blame.test.mjs` 加埋呢兩句嘅檢查。呢兩個檔 43 條全部通過；`tools/checkjs.sh`、`node --check`、`git diff --check`、`./scripts/build-dist.sh`、`dist` 兩項檢查通過。 之後成套重跑完成：第一組 297 條（294 通過、3 條略過、0 失敗），第二組 771 條全部通過（v148 檔少咗 2 條）。
- 校準頁（開始遊戲之前）冇手嗰陣仍然顯示「鏡頭對緊…」；遊戲入面冇任何鏡頭字句。
- 第三批（同日，治療師再提：「唔好俾病人覺得遊戲難玩」「放錯變成繼續加油／繼續努力」「照顧手震、反應慢、手眼協調一般嘅中風病人」）。全部只限病人玩；另一條流程照舊：
  - 放錯位（`triggerFeedback(false)`）：唔再出低沉錯誤聲、唔再出大交叉「✕」。改為畫面中間一句打氣（`showKeepGoing`，「繼續加油！」「繼續努力！」輪流，約 1.2 秒），同時讀出嚟。新元素 `#keepGoingOverlay`。英文版「Keep going!」「Keep it up!」。
  - 放錯唔再扣 3 分（四個位：`if(!gentleWrongFeedback()) score = Math.max(0, score - 3);`）。錯誤次數照舊喺背後記低（治療師數據冇變）。
  - 連續放錯五次唔再暫停成個遊戲、唔再彈「慢慢來」畫面（`wrongStreak >= 5 && !gentleWrongFeedback()`）。
  - `playWrongSound()` 喺病人玩嗰陣直接唔出聲（麻雀「超過 14 隻」「未能和牌」都一樣）。
  - 雪櫃相撞／出界、四架晾衫夾錯架：本身已經唔扣分，而家連錯誤聲同交叉都冇，改出打氣嗰句。
  - 放入唔同色衫籃、啤牌揀錯花色：語音只讀打氣嗰句（一次只讀一句），唔再讀「背心放去藍色籃。」「要揀紅心。」。病人畫面本身冇顯示呢句（指示欄喺病人畫面係收埋嘅），所以放錯之後遊戲唔會再講「應該放去邊」；啤牌頂嗰個大花色標籤同衫籃顏色照舊喺度。
  - 喺花瓶外面鬆手（插花）、喺所有衫籃外面放手（衫籃分類）：當係鏡頭跟甩，唔當係病人做錯。枝花／件衫靜靜返原位，唔出「未放到花瓶口，請再試一次。」「未放入籃，再試過。」、唔計錯、唔扣分、唔讀任何嘢（`flowersQuietMiss()`、`laundryUpdate` 新分支）。
  - 覆查過但冇改（留返畀治療師決定）：揸住物件超過 30 秒嘅安全暫停畫面（`MAX_HOLD_MS`，防止手越揸越緊）；訓練時間倒數；Level 5／6 游標照舊冇平滑（低延遲）。
  - 冇任何一樣變嚴：攞起、放低、範圍、時間門檻全部冇郁。
  - 新測試 4 條（`tests/v154-instant-ready-no-blame.test.mjs` 而家 21 條）：插花喺花瓶外面鬆手（瀏覽器模擬）、Level 5 點心連續放錯六次（瀏覽器模擬：冇交叉、冇扣分、冇暫停、六次都出同讀打氣句、之後放啱照計分）、兩條睇程式。
  - 用模擬手試過：Level 5 點心放錯碟 → 計咗 1 次錯、分數冇變、冇交叉、遊戲照行。Level 5 雪櫃放啱 → 照舊加 10 分。
  - 以前（v153）同而家並排（部門電腦 1413×653，模擬手）：Level 5 點心放錯碟：交叉＋分數 10 → 7、冇讀嘢 → 「繼續加油！」（有讀出）、分數照舊 10。Level 5 衫籃放錯色：交叉＋讀「背心放去藍色籃。」→「繼續加油！」（有讀出）。Level 6 插花喺花瓶外面鬆手：計 1 次錯＋讀「將枝花插入花瓶。」→ 冇計錯、冇讀嘢。全部冇頁面錯誤。對照表：`ych_rehab_qa_artifacts/v154/v154-qa-keep-going.jpg`。
  - 驗證（第三批之後成套重跑）：第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 775 條，774 通過、1 條失敗——`tests/v146-plain-instructions.test.mjs` 啤牌嗰條仲係要求讀「要揀…。」，已改為新規則（讀打氣句、唔讀提醒），之後單獨重跑呢個檔 11 條全過。之後只改咗兩行註解同文件，重跑 v154、v146 兩個檔同各項檢查，冇再成套重跑。
  - 要留意：連續放錯唔再自動重新講規則；放錯之後遊戲唔會講「應該放去邊」。病人如果唔明規則，要靠治療師喺旁邊提。
- 第四批（7/12 晚，治療師定名）：Level 5 設定頁兩張玩法卡改名，玩法、預設、偵測全部冇變。
  - Level 5 點心：「原本玩法」→「點心分類」（仍然係預設），「茶樓」→「飲茶」。
  - Level 5 洗衫：「同色衫籃」→「衣物分類」（仍然係預設），「洗衫晾衫」→「洗衫」。
  - Level 6 筷子點心同一張卡照舊叫「原本玩法」「茶樓」（`renderDimsumServeSettings` 按 Level 換名）。
  - 冇改：規則頁標題仍然係「洗衫晾衫」「茶樓飲茶」（同 Level 3／4 共用嘅名）；卡入面嘅細字說明；預設值 `dimsumServe:false`、`laundry5Story:false`。
  - 測試：`tests/v154-instant-ready-no-blame.test.mjs` 加一條瀏覽器測試（Level 5 四個名、右上角預覽字、Level 6 兩個名），共 22 條；`tests/v152-laundry5-story-flowers-baskets.test.mjs`、`tests/v153-dimsum-teahouse-serve.test.mjs` 各有兩句搵舊名嘅斷言改為新名。
  - 對照表：`ych_rehab_qa_artifacts/v154/v154-qa-level5-names.jpg`（部門電腦 1413×653，設定頁三張卡，冇頁面錯誤）。
  - 驗證：改名之後重建 dist，成套重跑：第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 776 條全過。`tools/checkjs.sh`、`node --check`、`git diff --check`、dist 兩項守衛（`__qa` 0、用字只有 `localization.js`）都過。只喺模擬畫面睇過，冇喺部門電腦或者病房平板睇。
- 第五批（7/12 晚，治療師再簡化）：兩張玩法卡只留個名。
  - 刪走卡入面嘅細字說明（Level 5 點心、Level 5 洗衫、Level 6 筷子點心都刪）。
  - 刪走「（預設）」兩個字。開頭揀邊個冇變：`dimsumServe:false`（點心分類／夾點心）、`laundry5Story:false`（衣物分類）。治療師講明唔使將「飲茶」「洗衫」設為預設。
  - Level 6 筷子點心：「原本玩法」→「夾點心」，「茶樓」照舊。
  - 測試：v154 嗰條瀏覽器測試加埋「兩張卡冇 small、冇『（預設）』、開頭揀邊個冇變」同 Level 6 新名；v152、v153 各一句斷言跟住改。
  - 對照表（重影）：`ych_rehab_qa_artifacts/v154/v154-qa-level5-names.jpg`，冇頁面錯誤。
  - 驗證：第五批改好之後重建 dist，成套重跑：第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 776 條全過。
- 第六批（7/12 晚，治療師更正）：Level 5 洗衫卡，大標題係「洗衫」，靚版個掣由「洗衫」改叫「晾衫」。所以而家係「衣物分類」／「晾衫」。規則頁標題仍然係「洗衫晾衫」。
  - 只改一個字眼同三句測試斷言（v152 兩句、v154 一條）。對照表重影。
  - 驗證：重建 dist，`tools/checkjs.sh`、`node --check`、`git diff --check`、dist 兩項守衛都過；重跑 v154、v152、v153 點心三個檔 63 條全過。呢一個字眼改動之後冇再成套重跑（成套結果係第五批嗰次）。只喺模擬畫面睇過，冇喺部門電腦或者病房平板睇。
- 第七批（7/12 晚）：兩張卡嘅標題刪走「玩法」兩個字：「點心玩法」→「點心」，「洗衫玩法」→「洗衫」。
  - v154 嗰條瀏覽器測試加埋標題檢查。對照表重影。
  - 驗證：重建 dist，各項檢查同 dist 兩項守衛都過；重跑 v154、v152、v153 點心三個檔 63 條全過。未再成套重跑（成套結果係第五批嗰次），推送之前要成套跑一次。
- 第八批（7/12 晚，治療師畀嘅最後清單）：三張卡跟清單嘅名同次序。
  - Level 5「點心」：飲茶／點心分類。Level 5「洗衫」：晾衫／衣物分類。Level 6「點心」：飲茶／夾點心（「茶樓」→「飲茶」）。
  - 靚版個掣排喺左邊。開頭揀邊個冇變（點心分類、衣物分類、夾點心），即係開頭着色嗰個喺右邊。
  - v154 嗰條瀏覽器測試跟住改次序，加埋 Level 6 揀「飲茶」之後右上角嘅字同「開頭揀邊個」檢查。對照表重影。
  - 驗證：重建 dist，各項檢查同 dist 兩項守衛都過；重跑 v154、v152、v153 點心三個檔 63 條全過。未再成套重跑（成套結果係第五批嗰次），推送之前要成套跑一次。
- 推送前（7/12 晚，治療師覆「推送 v154」）：喺最後嘅版本重建 dist 再成套重跑：第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 776 條全過。dist 兩項守衛都過。

## 2026-12-08 v155 — 揀邊個遊戲直接擺喺設定頁最頂；Level 5 格仔叫「點心」「洗衫」

- 起因（8/12 朝早，治療師用手機開 v154 之後覆「Problem」，附兩張截圖）：選擇遊戲頁嘅格仔仲叫「茶樓飲茶」「衣物分類」；設定頁淨係見到患側方向、遊戲時間同收埋咗嘅「進階設定（治療師用）」，見唔到「飲茶／點心分類」「晾衫／衣物分類」「飲茶／夾點心」嗰張卡。
  - 治療師冇寫字，以上係我睇圖嘅理解，要問返佢係咪呢個意思。
- 改動（只係字同位置）：
  - `#dimsumServeCard` 同 `#laundry5PlayCard` 由「進階設定」搬出嚟，擺喺設定頁最頂（患側方向上面），唔使撳開任何嘢就見到。其他遊戲照舊唔顯示呢兩張卡。
  - Level 5 選擇遊戲頁：「茶樓飲茶」→「點心」，「洗衫晾衫／衣物分類」→「洗衫」。設定頁大標題同右上角嘅字跟住改。
  - 規則頁標題同成績頁嗰行字顯示揀咗嗰個名：飲茶／點心分類／晾衫／衣物分類（新 `themePlayTitle`）。
  - Level 6 格仔照舊叫「筷子點心」，規則頁標題照舊。Level 3／4 嘅「茶樓飲茶」「洗衫晾衫」完全冇郁。
  - 開頭揀邊個冇變（點心分類、衣物分類、夾點心）。
  - 英文版加返：Laundry、Hang the laundry、Yum cha、Dim sum sorting、Pick up dim sum。
- 冇郁：任何偵測、計分、時間、朗讀次序、鏡頭設定。
- 測試：新增 `tests/v155-play-choice-in-view.test.mjs`（5 條：版本標記、原始碼兩條、手機 390×760 同部門電腦 1413×653 瀏覽器各一條）。舊測試跟新名同新位置改：v111（成績頁嗰行字）、v139（距離放寬）、v143（設定頁卡數 3 → 5）、v152 同 v153 點心（卡喺進階設定上面；規則頁標題「晾衫」）。
- 驗證：重建 dist，各項檢查同 dist 兩項守衛都過。成套結果見下面一行。
- 限制：只用模擬畫面睇過（手機同部門電腦尺寸），冇喺真 iPhone、部門電腦或者病房平板睇。
- 成套結果（8/12，喺呢個版本重建 dist 之後跑）：第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 781 條全過。未推送，等治療師批准。

## 2026-12-08 v156 — 主頁 Level 3 同 Level 6 改名

- 起因（8/12 朝早，治療師）：「可唔可以唔用佛相關嘅成語？」之後補充：「Level 3 同 level 6 我覺得可以改，其他都唔使改」。我提議咗幾個名，治療師揀咗「旭日初升」同「登峰造極」。
- 改動（只係主頁兩個名）：
  - Level 3：「佛光初現」→「旭日初升」（英文 The Rising Sun）。
  - Level 6：「萬佛朝宗」→「登峰造極」（英文 Reaching the Summit）。
  - Level 4「大鵬展翅」同 Level 5「如來神掌」照治療師意思保留。四個名下面嗰行細字冇改。
  - 「香港遊」閃咭嘅「萬佛寺」「天壇大佛」係地方名，冇改。
- 冇郁：任何遊戲玩法、偵測、計分、時間、朗讀。
- 測試：新增 `tests/v156-level-names.test.mjs`（4 條：版本標記、原始碼、手機 390×760 同部門電腦 1413×653 瀏覽器各一條，中英文都睇）。`tests/ui-layout.test.mjs` 同 `tests/v102-kungfu-theme-certificate.test.mjs` 跟新名改。
- 驗證：重建 dist，各項檢查同 dist 兩項守衛都過。成套結果見下面一行。
- 限制：只用模擬畫面睇過，冇喺真 iPhone、部門電腦或者病房平板睇。
- 成套結果（8/12，喺呢個版本重建 dist 之後跑）：第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 785 條全過。未推送，等治療師批准。

## 2026-12-08 v157 — Level 6 加「難度」：簡單／中等／難（手指要捏得幾實）

- 起因（8/12 下晝，治療師）：「暫時level 6嗰個偵測手指鬆緊程度可否變成難度的「簡單」？然後要一個比現在偵測門檻高少少的鬆緊程度，變成難度「中等」？ 然後要一個難度「難」門檻最高真的要捏+放先做到？」
- 做法：設定頁最頂加一張「難度」卡（唔使開「進階設定」），三個掣：簡單｜中等｜難。預設「簡單」。
  - 簡單：一直以來嘅判定，一個數字都冇改。
  - 中等：只係「捏住位」收窄少少，要捏實少少先算捏住。所有幫手功能照舊（到位自動準備、捏住停喺件嘢度就攞起、到目標停一停自動放低、聖誕樹 15 秒自動掛好）。
  - 難：「捏住位」收到最窄；而且幫手功能全部熄咗：要見到隻手打開 → 捏住 → 自己鬆開先計。
- 數字（全部係估計，未喺病人身上試過，可以再調）：
  - 三隻手指（插花、啤牌、麻雀）：捏住位＝最實嗰下 + 校準範圍嘅 56%（簡單）／44%（中等）／30%（難）。
  - 手上有工具（衣夾晾衫、佈置聖誕樹）：最實嗰下 + 校準範圍嘅 25%／20%／15%。
  - 煮蛋炒飯（握力器）：要揸到嘅升幅＝範圍嘅 25%／35%／50%；放鬆要回落 40%／50%／60%。
  - 鬆開位（幾時算放手）三個難度都一樣，冇改。攞住嘅時候唔會因為難度高咗而甩手。
- 「難」熄咗嘅幫手功能：`level6AutoPlaceEnabled`、`laundryAutoHangEnabled`、`level6ArriveArmEnabled`、`level6QuickReadyEnabled`、聖誕樹「捏住停喺飾物度就攞起」同「擺到棵樹停一停自動掛」、聖誕樹 15 秒自動掛好、衣夾故事版「到目的地停一停自動放低」。
- 三個難度都保留：v153「攞起之後有向目標郁過，中途鬆手都算」（呢個係真係鬆手）。
- 冇包：筷子點心。佢係「到位停住」嘅玩法，唔睇手指，所以冇呢張卡。
- 冇郁：Level 3／4／5；另一條流程；鏡頭設定；計分；時間。
- 「難」嘅字句：捏住嚟到件嘢度會叫「先打開隻手」／「先鬆開衣夾」；攞住到咗目的地叫「鬆開衣夾」／「打開隻手放低」。
- 舊測試：`v129`、`v130`、`v136`、`v140` 四個檔入面核對函數頭一行嘅寫法，改為容許多咗「難」嗰一行。
- 新測試：`tests/v157-level6-difficulty.test.mjs`（25 條）：三個難度嘅捏住位（三隻手指、衣夾、握力器）；六個遊戲喺「難」要打開 → 捏 → 鬆開先計，「簡單」「中等」照舊自動放低；聖誕樹「難」等 16 秒唔會自動掛；「難度」卡喺設定頁睇得到，筷子點心同 Level 5 冇。
- 限制：全部係用模擬手（電腦畫出嚟嘅手指位置）試，冇用真鏡頭、真手、真衣夾試過。「中等」「難」啱唔啱力度要喺病房試先知。
- 「難」嘅開局指示：原本寫「等一等」嘅嗰句改為叫病人自己鬆開（啤牌／麻雀「擺去放牌區，打開隻手」；插花「打開隻手，放低」；洗衫晾衫「擺到目的地，鬆開衣夾」；晾衫架「鬆開衣夾，就掛好」；聖誕樹「捏住，攞燈飾」「鬆開，掛燈飾」）。「簡單」「中等」字句冇變。新增一條測試核對（合共 26 條）。
- 三個掣下面嘅細字改短：「輕輕捏就得」／「要捏實少少」／「捏到最實，自己鬆開」（電腦畫面一行唔夠位）。
- 再多幾個舊測試要跟：`tracking-regression`（捏住位而家經難度助手）、`v76`、`v129`、`v130`（提示／語音嗰行寫法）、`v143`（設定頁多咗一張卡）、`v149`、`v150`（測試用沙盒加返 `level6Strict`，預設＝簡單）。`computeToolPinchState` 入面用 `typeof level6ToolPinchEnter === 'function'` 守住，舊嘅獨立抽出測試（v70／v75／v108／v110／v119）唔使改。
- 全套測試：第一組 297（294 通過、3 略過、0 失敗）；第二組 811（811 通過、0 失敗）。公開版重建 393 個檔，`__qa` 0，字眼檢查只得 `dist/public/localization.js`。
- QA 對照表：`ych_rehab_qa_artifacts/v157-qa-level6-difficulty.jpg`。
- 治療師（8/12 5:06pm）：「唔使描述難度有啲咩分別」→ 三個掣下面嘅細字說明刪走，只留「簡單」「中等」「難」；對應嘅英文字句一併刪走。玩法同門檻冇變。
- 刪走細字之後再跑全套測試：第一組 297（294 通過、3 略過、0 失敗）；第二組 811（811 通過、0 失敗）。公開版重建 393 個檔，`__qa` 0，字眼檢查只得 `dist/public/localization.js`。

## 2026-12-08 v158 — 字句：衣夾「放鬆」、「夾住」讀 gep6、Level 3「小試牛刀」

- 起因（8/12 傍晚，治療師，三句）：
  - 對住「鬆開衣夾」嗰句：「改為 「放鬆」」
  - 「「夾住」用 “gep6”」
  - 主頁四個名：Level 3 小試牛刀、Level 4 大鵬展翅、Level 5 如來神掌、Level 6 登峰造極。
- 改動一（衣夾遊戲字句）：
  - 校準頁：「○ 鬆開衣夾」→「○ 放鬆」；提示變成「慢慢放鬆、揸實幾次」。
  - 「難」嘅開局指示：「擺到目的地，鬆開衣夾」→「擺到目的地，放鬆」；「鬆開衣夾，就掛好」→「放鬆，就掛好」。
  - 「難」嘅語音同提示：「鬆開衣夾」→「放鬆」；「先鬆開衣夾」→「先放鬆」。
  - 治療師說明同動作提示：「返到衫籃先放鬆再攞下一件」；「放鬆 → 捏住衣夾攞起 → 舉高到衣架 → 等一等自動掛上」。
  - 英文：Relax / Relax first / Carry it to the place and relax / Relax and it hangs up。
  - 冇改：聖誕樹嘅「鬆開」；畫面細牌「擺過去，放鬆衣夾」。
- 改動二（「夾住」讀 gep6）：
  - 裝置把聲冇得指定讀音。所以筷子點心嗰句「夾住」改用一段本地音檔 `audio/cue/gep6_zyu6.mp3`（0.88 秒，約 8 KB，電腦合成女聲，唔係真人把聲）。
  - 同讚好人聲同一條路播（`cueVoicePlay`）：校準開始嗰陣預先載入；播緊當係有語音讀緊；新一句指示一嚟即停。
  - 音檔未載入、聲音未解鎖、英文版：照舊由裝置把聲讀。
  - 只包「夾住」呢一句。其他有「夾」字嘅句子（例如「夾去隻碟，等一等」「等一等，就夾起」）仍然由裝置把聲讀，讀音由裝置決定。
  - 音檔讀音核對：量度「夾」個韻母（頭兩個共振峰約 650 Hz 同 2200 Hz，係 e 音；同一把聲「筷」嘅 aa 音約 870 Hz 同 1450 Hz），音高同「住」一樣平。未有人親耳聽過，要治療師試聽。
- 改動三（主頁）：Level 3「旭日初升」→「小試牛刀」（英文 A First Taste of Skill）。名下面嗰行細字「初現曙光，神功開竅」冇改。Level 4／5／6 冇改。
- 冇郁：任何玩法、偵測門檻、時間、計分。
- 測試：新增 `tests/v158-peg-relax-wording.test.mjs`（10 條）。舊測試跟新字句：`v129`、`v130`、`v135`、`v156`、`v157`、`v102`、`ui-layout`。
- 真瀏覽器檢查（本機 http 伺服器＋Chromium）：音檔載入同解碼到；「夾住」播音檔，裝置把聲冇出聲；「捏住」由裝置把聲讀；新一句指示即時截停音檔。
- QA 對照表：`ych_rehab_qa_artifacts/v158-qa-wording.jpg`。
- 限制：只用模擬畫面同電腦量度，冇喺真 iPhone、部門電腦或者病房平板聽過。
- 全套測試（8/12，喺呢個版本重建 dist 之後跑）：第一組 297（294 通過、3 略過、0 失敗）；第二組 821（821 通過、0 失敗）。公開版重建 394 個檔，`__qa` 0，字眼檢查只得 `dist/public/localization.js`。未推送，等治療師試聽同批准。

## 2026-12-08 v159 — 飲茶放低圈同晾衫一樣大；「夾住／夾實」輪流

- 起因（8/12 晚，治療師，兩句）：
  - 「Level 5 和 level 6 的飲茶情境的虛線圈圈：應該要同晾衫嗰個圈圈一樣咁大」
  - 「「夾住」和「夾實」輪流替換 ok」「「放鬆」ok」
- 量度（改之前，部門電腦畫面 1413×653，單位係畫面像素）：
  - 飲茶攞起圈半徑 110；晾衫攞起圈半徑 104。本身已經差唔多。
  - 飲茶放低圈係扁橢圓，闊 119 × 高 89；晾衫放低圈（洗衣機）係正圓，半徑 119。細咗嘅係放低圈。
  - 平板直向：飲茶放低圈 122，晾衫 145。
- 改動一（放低圈）：
  - 扁橢圓改做正圓，半徑同晾衫放低圈一樣：部門電腦 119；電視 175；平板橫向 148（晾衫 144）；平板直向 148（晾衫 145）。
  - 圈頂照舊喺下巴下面，冇遮塊面，所以個圈係向下大咗。
  - 攞起圈冇改，冇細過，亦冇嚴過。
- 改動二（圈入面邊度都算）：
  - 大咗嘅圈同轉盤上面個蒸籠有重疊（中間兩位最明顯）。
  - 新規則：隻手由圈外面攞起，之後入到圈就算送到，即使仲喺蒸籠上面。
  - 攞起嗰刻已經喺放低位入面：要郁開大約一個蒸籠咁闊先算。之後圈入面邊度都得。所以照舊冇得原地攞起又原地放低。
  - Level 5 喺原地打開隻手：蒸籠返返轉盤，冇扣分，冇責備字句。Level 6 筷子：繼續夾住。
- 改動三（「夾住／夾實」輪流）：
  - 只係筷子掂到點心嗰句：第一次「夾住」，下一次「夾實」，之後輪流。真係讀咗出聲先當用咗一次。
  - 「夾實」新音檔 `audio/cue/gep6_sat6.mp3`（0.84 秒，約 7 KB，電腦合成女聲，唔係真人把聲），同「夾住」同一條路播。
  - 英文版：Hold it firmly with the chopsticks。
  - 冇改：手指同衣夾嗰句「捏住」；衣夾校準「放鬆／揸實」。
  - 音檔讀音核對：量度「夾」個韻母（頭兩個共振峰約 590–700 Hz 同 2040–2210 Hz，係 e 音）；「實」音高平而低。未有人親耳聽過，要治療師試聽。
- 冇郁：偵測門檻、時間、計分、攞起圈、其他遊戲。
- 測試：新增 `tests/v159-teahouse-ring-size.test.mjs`（10 條）。舊測試跟新數字：`v153-dimsum-teahouse-serve`、`v158-peg-relax-wording`。
- 真瀏覽器檢查（本機 http 伺服器＋Chromium）：部門電腦、平板橫向、平板直向三個畫面，Level 5 同 Level 6，四位家人個圈都喺場景入面，冇遮塊面；圈邊攞起、圈邊放低都得；停喺蒸籠上面唔當送到。
- QA 對照表：`ych_rehab_qa_artifacts/v159-qa-teahouse-ring.jpg`。試聽：`ych_rehab_qa_artifacts/v159-gep6-sat6-preview.mp3`。
- 限制：只用模擬畫面同電腦量度，冇喺真 iPhone、部門電腦或者病房平板試過。平板直向中間兩位個圈同蒸籠重疊比較多。
- 全套測試（8/12，喺呢個版本重建 dist 之後跑）：第一組 297（294 通過、3 略過、0 失敗）；第二組 831（831 通過、0 失敗）。公開版重建 395 個檔，`__qa` 0，字眼檢查只得 `dist/public/localization.js`。未推送，等治療師試聽同批准。

## 2026-12-08 v160 — Level 5 超市虛線圈同晾衫一樣大；衣夾「揸實」間唔中講

- 起因（8/12 晚，治療師，兩句）：
  - 「Also for level 5 supermarket 個啲虛線圈要大啲 好似晾衫嗰個咁大」
  - 對住「揸實」：「間唔中先呢個」
- 量度（改之前，部門電腦畫面 1413×653，單位係畫面像素）：
  - 超市攞起圈：貨架 45–62、八達通 62、雪櫃前面嗰袋 55、環保袋 85、收銀處購物車 106。晾衫攞起圈 104。
  - 超市放低圈：雪櫃／廚櫃 64、讀卡器 69、收銀枱 82、遞袋 85、購物車 105。晾衫放低圈 119。
- 改動一（超市個圈）：
  - 攞起圈最少同晾衫攞起圈一樣大（短邊 16%，直向 14%）；放低圈最少同晾衫洗衣機個圈一樣大（短邊 18%）。
  - 部門電腦：攞起圈 104、放低圈 118。平板直向：115、148。平板橫向：131、148。
  - 本身大過呢個數嘅（攞購物車 133）冇縮細。
  - 個圈有幾大，攞起同放低嘅範圍就有幾大，所以只會闊咗，冇嚴咗。
  - 貼住畫面邊嘅圈（例如讀卡器）會向入面移少少，成個圈喺畫面入面。
- 改動二（衣夾語音）：
  - 衣夾掂到衫嗰句：平時照舊「捏住」，每第三次講「揸實」。真係讀咗出聲先當用咗一次。
  - 「揸實」由裝置把聲讀（冇用音檔）。英文：Squeeze it firmly。
  - 冇改：手指嗰句「捏住」；筷子「夾住／夾實」輪流；衣夾校準「放鬆／揸實」。
  - 呢個係我對「間唔中先呢個」嘅理解，要治療師確認。
- 冇郁：偵測門檻、時間、計分、其他遊戲。
- 測試：新增 `tests/v160-supermarket-ring-size.test.mjs`（10 條）。`v159-teahouse-ring-size` 嘅語音測試跟新寫法。
- 真瀏覽器檢查（Chromium）：部門電腦（左、右患側）、平板直向、平板橫向，成個買餸流程用圈邊攞起、圈邊放低都得；每個圈都喺畫面入面；冇錯誤記錄。
- QA 對照表：`ych_rehab_qa_artifacts/v160-qa-supermarket-ring.jpg`。
- 限制：只用模擬畫面，冇喺真 iPhone、部門電腦或者病房平板試過。揸住真八達通／真環保袋嗰幾步，隻手會早少少「攞到」（個圈大咗）。
- 全套測試（8/12，喺呢個版本重建 dist 之後跑）：第一組 297（294 通過、3 略過、0 失敗）；第二組 841（841 通過、0 失敗）。公開版重建 395 個檔，`__qa` 0，字眼檢查只得 `dist/public/localization.js`。未推送，等治療師批准。

## 2026-12-08 v161 — 按主題播背景音樂（治療師自己揀嘅歌）

- 起因（8/12 晚，治療師）：
  - 「同埋係咪有音樂？」
  - 送嚟 14 首歌（其中一首重複）：「U can listen and add these music during the games of relevant themes ok??」
  - 再加一首 scene with flowers：「Also this quite good (can slow down a bit)」
- 之前：只有《佈置聖誕樹》有背景音樂（程式合成嘅音符）。其他遊戲冇。
- 歌嘅處理（14 首歌變 16 段，放喺 `audio/bgm/`，出處同改動寫喺 `audio/bgm/credits.json`）：
  - 全部較到差唔多一樣大聲（之前最大聲同最細聲差成 14 dB），而家每段都喺 −19.3 至 −20.9 LUFS。
  - 轉單聲道、細檔（每段 0.16–0.76 MB，合共 8.6 MB），頭尾靜音剪走，開頭淡入、結尾淡出。
  - 太長嘅分段：竹笛古箏分兩段；flowers & rain 用頭 196 秒分兩段；fast beat 用頭 120 秒。
  - scene with flowers 放慢到 0.9 倍（音調冇變）。
- 主題對照：
  - 超市（Level 3／4／5）：savvy supermarket sale、bossa nova
  - 茶樓／點心／筷子點心／麻雀：竹笛古箏（兩段）
  - 插花：scene with flowers（放慢）、flowers & rain（兩段）、spring
  - 佈置聖誕樹：calm christmas piano、christmas、christmas jazz
  - 保齡球／籃球：upbeat indie rock、fast beat、pure energy 3
  - 洗衫晾衫／衣夾／雪櫃／煮蛋炒飯／啤牌／香港遊：ukulele smile、bossa nova、pacific tune
- 播放規則：
  - 只係聲音，冇郁偵測、計分、時間。
  - 細聲（音量 0.45）；有指示或者讚好人聲嗰陣收到 0.35 倍，講完返返嚟。
  - 玩緊先播。暫停、休息、完結、切走個頁面即停；繼續玩就由停低嗰度接落去。
  - 一段播完停 2.5 秒，再播同一主題嘅下一段。每局完咗，下一局由下一段開始。
  - 一次只載入一段，遊戲開始之後先載入，唔阻開局。
  - 載入唔到：冇音樂，遊戲照玩。聖誕樹就用返原本嘅合成音樂。
  - 聖誕樹：有新歌就唔播合成音樂（唔會兩樣疊埋）；跳舞同完結嗰段照舊唔播。
  - 揀遊戲頁加「背景音樂：開／關」，喺呢部機記住（預設開）。關咗就連聖誕樹嘅合成音樂都唔播。
- 離線：16 段音樂同其他檔案一齊預先存入（每次更新要多下載約 8.6 MB）。
- 版權：檔名係 Pixabay 下載格式。Pixabay Content License 容許免費使用、唔使署名、可以修改；唔可以原封不動當獨立檔案分發。呢度每段都改過（單聲道、音量、剪接），而且係遊戲嘅一部分。出處照樣記低喺 credits.json。
- 冇郁：偵測門檻、時間、計分、字句、其他聲音（讚好人聲、提示音、聖誕樹跳舞音樂）。
- 測試：新增 `tests/v161-theme-music.test.mjs`（12 條）。
- 真瀏覽器檢查（Chromium，部門電腦畫面）：
  - 21 個遊戲開局，每個都播到啱主題嘅第一段，冇錯誤記錄。
  - 暫停即停、繼續由 3.25 秒位接返；讚好人聲出嗰陣音量 0.35 倍、講完返 1 倍；開關掣撳得、記得住。
  - 攞走全部音樂檔：超市冇音樂照玩；聖誕樹用返合成音樂。
  - 公開版：冇 `__qa`，開關掣喺度，音樂檔攞得到，冇錯誤記錄。
- 試聽：`ych_rehab_qa_artifacts/v161-theme-music-preview.mp3`（六個主題各一段，用遊戲入面嘅音量，中間有一句讚好示範收細）。
- 限制：
  - 我聽唔到音樂，只係量度音量、節奏同睇歌名嚟分主題，要治療師聽過確認。
  - 音量係估嘅，未喺電視、病房平板或者 iPhone 試過；iPhone 要聲音解鎖咗（撳過開始）先有音樂。
  - 公開版冇得用程式睇播放狀態，只確認咗程式同檔案喺入面。
- 全套測試（8/12，喺呢個版本重建 dist 之後跑）：第一組 297（294 通過、3 略過、0 失敗）；第二組 853（853 通過、0 失敗）。公開版重建 412 個檔，`__qa` 0，字眼檢查只得 `dist/public/localization.js`。
- 未推送：v158 至 v161 都只喺本機，等治療師批准。

## 2026-12-08 v162 — 音樂掣搬入遊戲畫面；快歌八成音量

- 治療師要求（8/12 夜）：
  - 「遊戲期間可以按「播/關音樂」」
  - 「較快節奏嘅音樂可以可以再細聲少少～80% volume (費事俾人越做越興奮，然後越心急)」
  - 「反而唔係主頁調校，而係遊戲期間調校，否則preset就係有音樂」
  - 「你搞完之後就直接推送及更新」
- 改動：
  - 揀遊戲頁嘅「背景音樂：開／關」攞走。每局一開始都有音樂。
  - 遊戲畫面右上嗰行掣最前面加「♪ 關音樂」。撳一下即刻停，個掣變「♪ 播音樂」；再撳就接住播返。
  - 關音樂只關今局：完咗或者開新一局就返做有音樂。唔再喺部機度記嘢（v161 嗰個儲存鍵冇出過街，已刪）。
  - 直向窄畫面（電話、平板直向）個掣只出「♪」，關咗就有條紅色斜線，咁嗰行掣唔會逼爆，亦唔會遮住左上角嘅牌。
  - 快歌一組（保齡球、籃球）用八成音量：0.45 × 0.8 = 0.36；有人聲嗰陣照樣再收細。其他主題唔變。
  - 英文：Stop music／Play music。
- 冇改：偵測數值、計時、計分、字句、人聲、其他掣嘅位置同大細。
- 測試：新增 `tests/v162-music-button.test.mjs`（10 條）；`tests/v161-theme-music.test.mjs` 嘅開關一條改寫。
- 真瀏覽器（Chromium）：
  - 部門電腦、平板直向、平板橫向、電話（390、360）、431、540 闊：個掣同其他掣、左上角嘅牌都冇重疊，畫面冇橫向捲動。
  - 保齡球開局播緊快歌，音量 0.36；撳掣即停；再撳接住播；停止之後開超市，自動有返音樂（0.45）。暫停照舊靜音。
  - 英文版字眼啱，轉返中文都啱。
- 已知：
  - 直向 561 至 600 闊嘅畫面，「返回」本身已經同左上角計數牌有少少重疊（舊問題，常見裝置冇呢個闊度），今次冇處理。
  - 平板直向地球掣遮住「停止」一角係舊問題，未處理。
- 全套測試（8/12，喺呢個版本重建 dist 之後跑）：第一組 297（294 通過、3 略過、0 失敗）；第二組 863（863 通過、0 失敗）。公開版重建 412 個檔，`__qa` 0，字眼檢查只得 `dist/public/localization.js`。
- 推送：治療師已批准（「你搞完之後就直接推送及更新」），v158 至 v162 一齊推送同部署。

## 2026-12-08 v163 —「自拍」掣只喺真係見到自己嘅遊戲先出

- 治療師要求（8/12 夜）：「其實橫掂都冇自拍㗎啦，唔係個個遊戲都有自拍真係見到自己個功能㗎嘛，冇自拍嗰啲剩係得背景嗰啲就唔需要呢個掣啦」
- 查到嘅嘢：
  - 「自拍」掣本來設定咗喺冇鏡頭畫面嘅遊戲收埋，但係掣嘅樣式蓋過咗隱藏設定，所以 24 個玩法全部都出咗個掣。
  - 用假鏡頭逐個玩法撳一次、比較前後畫面：真係見到自己嘅只有插花（Level 5／6）、點心分類、衣物分類、筷子點心（簡單版）、舊版衫架、Level 3 飲茶鏡頭畫面（畫面變咗六成至九成）。
  - 香港遊、洗衫晾衫故事（Level 3／4／5／6）、茶樓（Level 5／6）、煮蛋炒飯成個畫面都係畫好嘅背景，撳「自拍」乜都唔變。
- 改動：
  - 加 `gameSceneCoversCameraView()` 同 `selfieButtonUseful()`：成個畫面畫晒背景嘅玩法唔出「自拍」。
  - 加樣式 `#btnSelfieBackground[hidden]{ display:none; }`，隱藏先至真係生效。
  - 冇個掣嘅玩法一定係白色底模式（唔會困喺鏡頭模式）。
- 冇改：白色底設定（`usesCameraViewBackground` 原封不動）、偵測數值、計時、計分、字句、音樂、其他掣。
- 測試：新增 `tests/v163-selfie-button.test.mjs`（7 條）。
- 真瀏覽器（Chromium，假鏡頭）：32 個玩法逐個睇，有鏡頭畫面嗰 7 個出「自拍」而且撳落去真係見到鏡頭畫面；其餘 25 個冇個掣；冇其他掣受影響。部門電腦、平板直向、電話三種畫面嗰行掣都冇重疊。
- 全套測試（8/12，喺呢個版本重建 dist 之後跑）：第一組 297（294 通過、3 略過、0 失敗）。第二組 870：842 通過；有 23 條冇跑成（v157 難度檔 21 條、v96 檔 2 條），原因係測試瀏覽器中途自己關咗（機器空間得返 252M），另有 5 條因為我停咗個卡住嘅檔而略過。清咗空間之後單獨重跑呢兩個檔：32 條全部通過。公開版重建 412 個檔，`__qa` 0，字眼檢查只得 `dist/public/localization.js` 一個。
- 未推送：v163 只喺本機，等治療師批准。

## 2026-12-08 v164 —「暫停」同「休息」合併做一個掣

- 治療師要求（8/12 夜 10:32）：「同埋都可以將休息同暫停合併 「暫停/休息」真係暫停先至再要我地去撳個原因」
- 理解：一個掣就夠，撳落去唔使揀原因；真係停止嗰陣先至問原因。
- 查到嘅嘢：
  - 「Ⅱ 暫停」只係定住個遊戲，畫面照舊；「休息」定住個遊戲再出休息畫面。兩個都冇問原因，只有「停止」先問。
  - 休息畫面有個永遠停喺 00:00 嘅鐘（佢只喺另一條流程嘅定時小休先識行）。
  - 休息畫面嗰個「繼續」掣啲字好細，因為字體設定寫錯咗，瀏覽器當冇設定。
- 改動：
  - 刪走「Ⅱ 暫停」掣，「休息」掣改名「暫停／休息」（英文 Pause / Rest）。
  - 撳一下：遊戲定住，出休息畫面，一個大掣「患者已準備好，繼續訓練」。
  - 自己撳嘅休息唔出個鐘；另一條流程嘅定時小休照舊有鐘。
  - 「繼續」掣啲字放大到 19 至 24 px、粗體。
  - 另一條流程：每撳一次照舊記一次暫停，休息秒數照舊記。
- 冇改：「停止」同佢五個原因、安全暫停畫面、30 秒握持暫停、偵測數值、計時、計分、遊戲字句、音樂（暫停照舊靜音）、其他掣嘅次序。
- 測試：新增 `tests/v164-pause-rest-one-button.test.mjs`（8 條）；`tests/v162-music-button.test.mjs`、`tests/v163-selfie-button.test.mjs` 各有一行唔再要求有獨立嘅暫停掣。
- 真瀏覽器（Chromium）：部門電腦、平板直向同橫向、電話（390、360）。嗰行掣放得落；撳落去出休息畫面；撳「繼續」返去玩；音樂靜咗又返嚟；「停止」照舊問原因；冇頁面錯誤；英文版字眼啱。
- 已知：
  - 平板直向地球掣遮住「停止」一角係舊問題，未處理。
  - 未喺電視、病房平板、iPhone 實機睇過。
- 全套測試（8/12，喺呢個版本重建 dist 之後跑）：第一組 297（294 通過、3 略過、0 失敗）；第二組 878（878 通過、0 失敗）。今次完整跑晒，冇再出現測試瀏覽器中途關閉。公開版重建 412 個檔，`__qa` 0，字眼檢查只得 `dist/public/localization.js` 一個。
- 未推送：v163 同 v164 都只喺本機，等治療師批准。

## 2026-12-08 v165 — 遊戲網站唔再出現「患」字

- 治療師要求（8/12 夜 11:06）：「刪除「患者已準備好，」然後剷除任何有「患」字 （費事啲病人見到唔開心）」
- 改動（只改字眼）：
  - 「患者已準備好，繼續訓練」→「繼續訓練」；「患者已準備好，繼續」→「繼續」。
  - 「患側方向」→「訓練：」；「左患側／右患側」→「左手／右手」；未揀就提示「請先揀左手定右手」。
  - 「患者要求停止」→「想停止」。
  - 「患手…」：句子通順就直接講動作（揸住真筷子、三指張開、隻手入鏡），其餘用「訓練手」。
  - 「患臂」→「手臂」；「患臂主動」→「單手主動」；「患側」→「訓練側」；「患側上肢」→「手臂」；「移到患側放牌區」→「移到放牌區」。
  - 「請讓患者…」嗰類句子改為直接講指示。
  - `index.html` 大約 180 行，另加 `shoulder-flexion-controller.js`、`level4-elbow-calibration.js`、`localization.js` 嘅字表。
- 冇改：儲存同傳送嘅值（left／right、五個停止原因）、偵測數值、計時、計分、音樂、版面、英文字眼（除咗上面改名嗰幾個掣）。
- 冇掂：另一條流程嘅記錄表格同佢自己資料夾入面嘅頁面。中途改問卷字眼可能影響前後答案比較，留返治療師決定。
- 測試：新增 `tests/v165-kind-wording.test.mjs`（8 條）；13 個舊測試檔入面對應嘅字眼一齊更新。
- 真瀏覽器（Chromium）：主頁、Level 3／5／6 設定頁、Level 6 遊戲畫面、休息畫面、安全暫停、停止問題，全部冇「患」字；冇頁面錯誤。
- 已知：
  - 圖片同示範動畫入面如果有畫死嘅字，今次冇逐張睇。
  - 公開版 `localization.js` 仲有三個字表條目有呢個字，屬於另一條流程，公開網站唔會顯示。
  - 未喺電視、病房平板、iPhone 實機睇過。
- 全套測試（v165）：第一組 297（294 通過／3 略過／0 失敗）；第二組 886／886 通過。
- 補充（8/12 夜 11:25–11:27，同一版）：
  - 治療師：「訓練：」→ 設定頁標題由「訓練邊隻手」改為「訓練：」，後面跟「左手／右手」；未揀嘅提示改為「請先在上方揀左手定右手」。
  - 治療師：刪除「停止後會安全結束這一節，相機會關閉；已記錄的資料不會自動匯出或消失。」→ 停止畫面只留問題、五個原因、「取消，繼續訓練」同「返回主頁」。停止之後做嘅嘢（收相機、資料處理）冇變，只係唔再寫出嚟。
- 全套測試（加埋補充之後重跑）：第一組 297（294 通過／3 略過／0 失敗）；第二組 887／887 通過。

## 2026-12-08 v166 — 遊戲以外嘅版面改用書面語

- 治療師要求（8/12 夜 11:46）：「除咗遊戲期間的版面之外，其他版面盡量要繁體中文書面語！」
- 改動（只改字眼）：
  - 主頁「詳情」：「伸出隻手」→「伸出手」；「揸住真筷子／衣夾，校準時一齊揸住開合幾次」→「手持真筷子／衣夾，校準時一同開合數次」；圖片來源說明改書面語。
  - 選遊戲卡嘅簡介（讀屏用嘅說明）：例如「撞冧全部樽」→「擊倒全部球瓶」、「揸拳頭攞起…打開隻手就掛好」→「握拳拿起…張開手便掛好」、「同屋企人剔滿點心紙就埋單」→「與家人剔滿點心紙便結帳」。
  - 設定頁：「一般唔使改」→「一般無須更改」；「請先揀左手定右手」→「請先選擇左手或右手」；「着燈兩架／四架／六格」→「亮燈兩架／四架／六格」；「握力器揸幾多下」→「握力器按壓次數」；「13／22／35 下」→「次」；字體大小「細」→「小」；治療師備註全部改書面語。
  - 相機校準頁：「鏡頭對緊…」→「鏡頭對準中…」；「病人坐喺綠框入面」→「病人坐在綠框內」；「揸住握力器，成隻手入鏡」→「手持握力器，整隻手入鏡」；各句狀態提示改書面語。
  - 成績頁：各故事遊戲嘅完成句子，例如「今次完成咗 2 轉（由入超市買餸到返屋企收好）」→「今次完成了 2 輪（由進入超市購物到回家收好）」；「埋咗 1 次單」→「結帳 1 次」；「自己掛好」→「自行掛好」。
  - `index.html` 約 90 句，`localization.js` 字表對應嘅中文鍵一齊改（英文句子冇變）。
- 刻意冇改（仍然係口語）：
  - 遊戲期間見到同聽到嘅所有字句（指令、讚好、休息／停止畫面、遊戲入面嘅難度標籤）。
  - 每個遊戲開局前嗰版短句規則頁（會讀出嚟，v146 特登寫成口語短句）。
  - 遊戲名（去超市買餸、洗衫晾衫、雪櫃收納…）、主頁口號同「膊頭屈曲」、煮蛋炒飯步驟名（落油、落鹽…）、衣物名。
- 冇改：偵測數值、計時、計分、儲存同傳送嘅值、音樂、版面、英文句子。
- 冇掂：另一條流程嘅記錄表格。
- 測試：新增 `tests/v166-written-chinese.test.mjs`（9 條）；18 個舊測試檔入面對應嘅字眼一齊更新。
- 真瀏覽器（Chromium）：逐版抽出主頁、選遊戲頁、全部遊戲嘅設定頁、安全頁、校準頁、成績頁嘅文字，再搵口語字，只剩開局規則頁（刻意保留）；冇頁面錯誤。
- 已知：
  - 圖片同示範動畫入面畫死嘅字今次冇逐張睇。
  - 設定頁「着燈」改咗「亮燈」，但遊戲入面仍然講「着燈」（遊戲期間保留口語）。
  - 未喺電視、病房平板、iPhone 實機睇過。
- 全套測試（v166，9/12 凌晨，重建 dist 之後跑）：第一組 297（294 通過／3 略過／0 失敗）；第二組 896／896 通過。第一次跑第二組有 11 項舊測試仍然對住舊字句（唔係功能問題），更新之後成組重跑先全部通過。公開版重建 412 個檔，`__qa` 0，字眼檢查只得 `dist/public/localization.js`。
- 補充（9/12 凌晨 12:46，同一版）：治療師：刪除「病人」。
  - 「病人坐在綠框內」→「請坐在綠框內」。
  - 「適合手部較易疲倦的病人」→「適合手部較易疲倦時使用」。
  - 「可以讓病人手持真卡及真袋」→「可以手持真卡及真袋」。
  - 「校準後會鎖定病人的手繼續追蹤」→「校準後會鎖定訓練手繼續追蹤」。
  - 「…而且有治療師在旁監督的病人。」→「…並有治療師在旁監督時使用。」
  - 公開版 `index.html` 而家冇「病人」兩個字；成個公開版（包括字表）都搵唔到；原始碼入面只剩程式註解（唔會出現喺網站）。英文句子冇改。
  - 測試檔加多一條（共 10 條）。
- 9/12 凌晨 2:02 治療師批准（「推送 v163 至 v166 去正式網站」）：已推送（原始碼 `48b5c01`、部署 `7288685`），正式網站確認係 v166；線上頁面冇「病人」同「患」字。

## 2026-12-09 v167 — Level 6 全部遊戲掂到物件嗰句都講「夾住」（錄好嘅聲，gep6）

- 治療師（9/12 凌晨 2:10）：點解「夾住」變咗做「mik 住」？查過：v163 至 v166 冇改過讀出嚟嘅指令；筷子點心先用錄音「夾住／夾實」，衣夾晾衫、插花、啤牌、麻雀一直係由裝置把聲讀「捏住」（v148 定落），聽落唔啱。
- 治療師指示（2:13）：「All level 6 games should 用錄好嘅聲讀 gep6 !!」
- 改動（只改讀出嚟嗰句）：
  - 插花、啤牌、麻雀：隻手掂到物件，由「捏住」（裝置把聲）改為「夾住」（錄音 `audio/cue/gep6_zyu6.mp3`）。
  - 衣夾晾衫：平時由「捏住」改為「夾住」（錄音）；每第三次照舊講「揸實」（v160 治療師指示，呢句仍然由裝置把聲讀）。
  - 筷子點心：冇改，照舊「夾住」「夾實」輪流（兩句都係錄音）。
  - 聖誕樹（Level 6）：冇改，照舊只講「攞…」「掛…」兩句。
  - 英文版：冇改（照舊 "Pinch it"）。
- 做法：`PLAIN_VERB_PINCH_HOLD_SPOKEN = '夾住'`；`publicPatientVoiceSay()` 喺真係講出口嗰下先換字。冇加新音檔。
- 冇改：畫面上嘅字（提示牌仍然寫「捏住」「捏住衣夾」）、開局規則頁、偵測門檻、計分、時間、音樂。冇變嚴。
- 留意：錄音未載入好、或者聲音未解鎖嗰陣，會由裝置把聲讀「夾住」，讀音未必係 gep6（同筷子遊戲一向一樣）。
- 測試：新 `tests/v167-level6-gep-voice.test.mjs`（8 條）；v159、v160 兩個舊測試跟住更新。
- 真瀏覽器（Chromium）：講「夾住」播 0.88 秒錄音、裝置把聲冇出聲；「夾實」播 0.84 秒錄音；「揸實」由裝置把聲讀。未喺真 iPhone、平板、電視試聽。
- 全套測試：第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 905 條全過。公開版重建 412 個檔案，`__qa` 0，字眼檢查只得 `localization.js`。
- 9/12 朝早 8:11 治療師批准（「推送 v167 去正式網站」）：已推送（原始碼 `d9e3c9c`、部署 `cf1c2fb`），正式網站確認係 v167；兩段錄音喺線上都載入到。未喺真機試聽。

## 2026-12-10 v168 — Level 6 啤牌／麻雀：手指放鬆，隻牌就真係離手（攞錯可以原地放返低）
- 治療師 10/12 夜晚："Can the mahjong and poker card games of level 6: can really release the card or mahjong when the patient release the pinch???"／"Especially when the patient picked the wrong card or mahjong, she wants to put it back (release) to the original position instead of putting it to the “放牌區”"
- 原因：攞住牌之後，要兩隻手指都打開到校準範圍嘅 70% 先當鬆手。手指只係放鬆（未打到咁開）就一直當「仲夾住」，隻牌黐住隻手，去到放牌區停 0.4 秒先自動放低，所以攞錯都只可以擺入放牌區。
- 改動一（啤牌、麻雀；簡單／中等）：攞住牌嗰陣，手指放鬆都當鬆手。兩樣都要啱：
  - 手指開度去到 v130 一直用緊嘅「放鬆位」（校準範圍嘅 40%）
  - 比今次攞住期間最實嗰下打開多咗校準範圍嘅 25%（最少 0.05），兩隻手指都要有郁
  - 之後照舊要穩定 60 毫秒，再維持 220 毫秒先放低
- 輕輕夾住但一直冇鬆嘅手唔會跌牌（要比自己最實嗰下明顯打開先算）。
- 放低之後一秒內，隻手繼續當「已鬆開」，除非再夾返實一半或以上；所以啱啱放低嗰張牌唔會即刻黐返隻手。
- 改動二（麻雀）：攞起一組牌，帶返去原本個位先鬆手＝放返低，唔當係揀咗。向放牌區郁咗先鬆手嘅照舊計（v153 冇改，郁少少都計）。
- 啤牌本身已經係：揀錯花色喺放牌區以外鬆手就返原位、唔扣分；揀啱花色向放牌區郁過，中途鬆手照計分。呢兩樣冇改。
- 冇改：攞起嘅判定、70% 打開、到放牌區停 0.4 秒自動放低、220 毫秒鬆手時間、「難」（照舊要自己打開隻手）、衣夾、聖誕樹、筷子、煮蛋炒飯、Level 5、另一條流程。（插花喺同一晚加埋，見下面「追加」。）
- 新數字：`LEVEL6_HELD_RELAX_RISE 0.25`、`LEVEL6_HELD_RELAX_MIN_DELTA 0.05`、`LEVEL6_HELD_RELAX_DIGIT_SHARE 0.5`、`LEVEL6_HELD_RELAX_MIN_HOLD_MS 300`、`LEVEL6_HELD_RELAX_LATCH_MS 1000`。
- 代價：攞住牌行緊嗰陣，如果手指鬆咗（比最實嗰下打開多過四分一範圍），隻牌會離手。揀啱而且向放牌區郁過嘅照計分；其他返原位，唔扣分、冇錯誤聲。
- 測試：新 `tests/v168-level6-relax-release.test.mjs`（13 條，用真函數）；v153 舊測試兩句跟住更新。
- 全套測試：第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 918 條全過。公開版重建 412 個檔案，`__qa` 0，字眼檢查只得 `localization.js`。
- 對照圖：`ych_rehab_qa_artifacts/v168-qa-relax-release.jpg`（模擬手部資料；未用真鏡頭試過）。
- 未推送：v168 只喺本機，等治療師批准。
（以上三行係第一次提交 `bc12324` 嘅結果；追加之後嘅最新結果喺呢段最底。）
- 真瀏覽器（Chromium，模擬手指開度）：攞錯牌帶去半路再帶返原位、放鬆到 0.48（舊版要 0.64）→ 約 0.4 秒後返原位、冇扣分、之後 1.5 秒冇黐返；再夾實 → 再攞起。揀啱嘅牌半路放鬆 → 計分。麻雀帶返原位放鬆 → 放返低；半路放鬆 → 計。一直夾住行去放牌區 → 自動放低。舊版同一個動作：隻牌一直黐住隻手。
- 限制：只用模擬手試過，未喺真人、真鏡頭試。25% 呢個數要床邊試過先知啱唔啱。
- 追加（同一晚 11:33–11:34 pm，仍然係 v168，未推送）：
  - 治療師：「插花今次冇改，要唔要加埋同一個放鬆規則？」→ "Sure"；「同埋麻雀唔好有一個死局，然後再出嘅時候其實係要多三張牌，但係剩低只有兩張牌」；「同埋而家麻雀啲牌選項遮住咗，原本已經有嘅牌」。
  - 插花：`LEVEL6_HELD_RELAX_THEMES` 加 `'flowers'`（插花攞住嘅嘢記喺 `carrier`，啤牌／麻雀記喺 `picker`）。由花盤攞起嘅花帶返去原本個位先放鬆＝放返低（同麻雀一樣用 `level6CameBackHome`）；向花瓶郁過中途放鬆照舊插入花瓶（v153）；原地放鬆＝靜靜返花盤（v154 本身已經唔出錯誤）。
  - 麻雀死局：逐局逐個次序試過，公開版只有第 6 局有：揀咗「北北北」→「北北」跟住收起 → 仲爭兩隻，但枱面只剩「一二三筒」（三隻），擺唔落，揀佢乜都唔會發生。（治療師講嘅數字係調轉咗，但係同一個問題。）
  - 修正（只限公開版，新 `mjKeepWinnable()`）：每次揀完同開局都檢查。揀咗都食唔到糊嘅組＝變淡、唔俾揀（唔寫「已用」）；冇一組揀得＝喺變淡嗰格換上呢局備用嗰組（第 6 局換上「五筒一對」，食大四喜）；萬一連備用都冇＝靜靜由呢局開頭再嚟（八局都唔會行到呢步，測試有逐個次序玩到尾）。
  - 順帶：第 3、5、7、8 局揀咗一組三隻之後，另一組三隻本身已經擺唔落；以前佢照樣亮住，揀佢乜都唔會發生，而家會變淡。
  - 牌組遮住手牌：公開版（放牌區喺側邊嗰款）牌組以前固定喺畫面高度 67%，部門電腦（1413×653）手牌第二行去到 395，牌組由 366 開始，遮咗 29 像素。而家牌組一定喺手牌下面 14 像素開始；畫面唔夠高先將牌組格仔縮矮（最矮 64），再唔夠先將手牌縮細（最細 44）。部門電腦：牌同格仔大細冇變，只係牌組落低咗 44 像素。平板直向冇變。
  - 量度（真瀏覽器）：1413×653、1366×600、1180×820、1024×768、820×1180、1920×1080、844×390、390×844：牌組全部喺手牌下面（最少 14 像素）同畫面入面。
  - 冇改：麻雀八局嘅牌、番數計法、另一條流程（四組牌照舊）、Level 5 直排版面、啤牌版面。啤牌喺 1413×653 上下兩行有少少重疊（一向都有），今次未改。
  - 測試：`tests/v168-level6-relax-release.test.mjs` 變 14 條（插花一條）；新 `tests/v168-mahjong-no-dead-end.test.mjs` 7 條（八局全部次序玩到尾、第 6 局、變淡、另一條流程、十種畫面排位）。
  - 舊測試跟住更新：`tests/v130-bare-reopen-after-place.test.mjs` 插花一條（以前寫「放鬆唔會離手」；而家：鬆少少照攞住、清楚放鬆就離手而且照計分、完全打開照放手）；`tests/v153-level6-release-anywhere.test.mjs` 插花一句原文比對。
  - 全套測試（追加之後）：第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 926 條，924 通過，2 條失敗係上面兩個舊測試仲寫住插花舊規則。更新之後呢兩個檔案 20 條全過（只改咗測試檔，`index.html` 冇再郁，所以冇重跑成套）。
  - 公開版重建 412 個檔案，`__qa` 0，字眼檢查只得 `localization.js`。
  - 對照圖 2：`ych_rehab_qa_artifacts/v168-qa-2-mahjong-flowers.jpg`（模擬手部資料；未用真鏡頭試過）。第一張對照圖註腳已更新（插花已加、麻雀牌組已修正）。
  - 未推送：等治療師批准。
  - 11/12 朝早 8:35 治療師批准（「可以，推送 v168 去正式網站」）：已推送（原始碼 `aa1525a`、部署 `8d63f09`），正式網站確認係 v168，同公開版檔案逐字節一樣，冇頁面錯誤。未喺真機試。

## 2026-12-11 v169 — Level 6 啤牌：錯嘅牌唔再咁容易夾起
- 治療師 11/12 朝早 8:37：「錯嘅牌唔好咁容易夾囉」
- 原因（三樣加埋）：
  - 隻手去到任何一張牌，把聲都講「夾住」，錯嘅牌都一樣
  - 夾住隻手停喺一張牌上面 0.3 秒就攞起（打開再夾更快，約 0.1 秒），啱定錯都一樣
  - 隻手喺兩張牌中間，邊張中心近就揀邊張，唔理啱定錯
- 改動（只限公開版 Level 6 啤牌，只限錯花色嘅牌；三個難度都一樣）：
  - 錯嘅牌要一直夾住、停喺佢上面 1.5 秒先攞得起（`LEVEL6_WRONG_CARD_PICK_MS 1500`）。打開再夾、到位即準備呢兩條快路，錯嘅牌都唔行，一律等 1.5 秒
  - 揀牌嗰陣錯嘅牌當遠咗半個牌半徑（`LEVEL6_WRONG_CARD_REACH 0.5`；部門電腦約 50 像素）。隻手喺啱同錯兩張牌中間就揀啱嗰張；隻手真係喺錯嘅牌上面先揀錯嘅牌。掂到牌嘅範圍冇改
  - 隻手去到錯嘅牌，把聲唔再講「夾住」。去到啱嘅牌照舊講
- 啱嘅牌：攞起嘅判定、時間、範圍一個數字都冇改（冇變嚴）。
- 冇加：扣分、錯誤聲、新字句。錯嘅牌仍然攞得起（夾住停夠 1.5 秒）。
- 冇改：麻雀（擺唔落嘅組 v168 已經變淡唔俾揀）、插花、衣夾、聖誕樹、筷子、煮蛋炒飯、Level 5 啤牌、另一條流程；v168 手指放鬆離手；攞起錯嘅牌之後把聲照舊講「攞住，擺去放牌區。」；錯嘅牌擺入放牌區照舊收走再打氣（v146／v154）。
- 測試：新 `tests/v169-wrong-card-pick.test.mjs`（14 條）。舊測試跟住更新三處：`tests/v136-arrival-arms-pickup.test.mjs` 一句原文比對；`tests/v153-level6-release-anywhere.test.mjs` 同測試用助手 `__qa.cards.place()` 攞錯牌嗰步由夾 0.5 秒改做夾 2 秒。
- 真瀏覽器（Chromium，模擬手，1413×653）：
  - 錯嘅牌：以前夾住停約 0.4 秒就攞起、把聲講「夾住」；而家 0.4 秒、1 秒都未攞起，約 1.5 秒先攞起，把聲冇講「夾住」
  - 啱嘅牌：新舊一樣（打開再夾 4–6 格畫面；夾住停低 11–13 格畫面）
  - 隻手喺梅花 9 同紅心中間（近梅花 9 少少）：以前攞梅花 9，而家攞紅心
  - 夾住經過錯嘅牌約 0.7 秒再去紅心：以前攞咗錯嘅牌，而家攞紅心
- 全套測試：第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 940 條，939 通過，1 條失敗係 `tests/v114-public-no-keepsake.test.mjs` 讀到未重建嘅舊公開版（仲係 v168）。重建之後呢個檔案同 v169 測試 19 條全過（`index.html` 冇再郁，所以冇重跑成套）。
- 公開版重建 412 個檔案，`__qa` 0，字眼檢查只得 `localization.js`。
- 對照圖：`ych_rehab_qa_artifacts/v169-qa-wrong-card.jpg`（模擬手部資料；未用真鏡頭試過）。
- 限制：只用模擬手試過，未喺真人、真鏡頭試。1.5 秒同半個牌半徑呢兩個數要床邊試過先知啱唔啱。手震得犀利嘅話，喺錯嘅牌上面停唔夠 1.5 秒就會重新計時。
- 未推送：v169 只喺本機，等治療師批准。
- 11/12 下晝 2:34 治療師批准（「可以，推送 v169 去正式網站」）：已推送（原始碼 `d1e82e3`、部署 `431cc0e`），正式網站確認係 v169，首頁同公開版檔案逐字節一樣，冇頁面錯誤。未喺真機試。

## 2026-12-13 v170 — Level 3／4 全部遊戲：每舉 10 下，休息 20 秒或 30 秒
- 治療師 13/12 夜晚：「請加在所有level 3及level 4遊戲」「所有都是休息30秒」「要大大隻字寫「休息30秒」」「然後有倒計時」「可選預先選休息20或30秒」
- 改動（只限公開版 Level 3／4，九個主題都一樣）：
  - 每真正舉高 10 下（`SHOULDER_REST_EVERY_REPS 10`）休息一次。數嘅係「由低位舉到目標」，或者動畫完結隻手仲舉緊（v137 舉住照計）嗰啲；唔跟「完成次數」
  - 畫面中間一張大卡：「休息 30 秒」＋大倒數。開始讀「休息三十秒，放低隻手。」，完結讀「休息完，繼續。」，再讀返而家嗰句指示
  - 設定頁新增一格「每 10 下休息」：20 秒／30 秒，預設 30 秒；揀咗 Level 3／4 嘅遊戲先出
  - 第 10 下嘅動畫、故事過場播完先開始休息
  - 休息期間：唔交新畫面俾膊頭偵測（佢嘅狀態原封不動），舉手唔計數；畫面上嘅嘢留喺起點
  - 休息時間計入遊戲時間；撳「暫停／休息」倒數會停；淨返少過 60 秒唔再休息
  - 佈置聖誕樹 Level 3／4：角色跳舞嗰段就係休息，由「每玩 2 分鐘」改做「每 10 下」，長度跟設定（20／30 秒），同樣有大卡同倒數。一棵樹啱啱 10 下：第 10 下砌完棵樹，就先慶祝，角色喺砌好嘅樹前面跳舞休息，之後先開新一棵（新 `xmasQueueDanceAfterTree()`）
  - 聖誕樹跳舞休息期間舉手唔再加「完成次數」（v169 會加，但掛唔到嘢）。跳舞開始嗰刻隻手仲舉緊嘅話，嗰一下照計（放低手就計），之後先唔計
- 治療師 14/12 再加（未推送，所以仍然係 v170，標記冇變）：「休息要綠色字，然後每一秒要倒數「00:30」「00:29」「00:28」…」，休息時要有部門三位治療師嘅卡通彈出嚟、拎住休息牌
  - 「休息 30 秒」同倒數都改做綠色（`SHOULDER_REST_GREEN #15803d`）
  - 倒數寫成「00:30」→「00:29」→ …（`shoulderRestClock`），每個字固定闊度，跳秒唔會左右郁
  - 卡通：三張新圖 `img/rest/therapist1.png`／`therapist2.png`／`therapist3.png`（每張約 200 KB，透明底，塊牌留空，「休息」／"Rest" 兩個字由程式寫）。第 1 次休息出第一位，第 2 次第二位，第 3 次第三位，之後輪流
  - 動畫：0.6 秒由畫面底彈上嚟，之後輕輕上落郁；最後半秒落返去
  - 位置：橫向畫面企喺大卡右邊；直向畫面企喺大卡下面。電話直向右下角有個細鏡頭畫面，卡通企喺佢左邊。大卡唔遮住左上角「現在／目標」細牌
  - 圖片喺 Level 3／4 遊戲開始就預先載入；未載入完就只出大卡同倒數
  - 佈置聖誕樹：跳舞嘅聖誕角色照舊，冇加治療師卡通；大卡一樣轉綠色同「00:30」
  - 治療師 14/12 睇完對照表：第一位嘅卡通要金色框眼鏡，肩章白色底、綠色條 → 重畫 `img/rest/therapist1.png`（其他不變）
- 治療師 14/12 再加（未推送，仍然係 v170）：「然後左上的所有設定該隱藏在「⚙️」的符號，按它才會顯示」
  - 第一次做錯咗：收埋咗左上角嘅「完成次數」「時間」「現在／目標」。治療師附相澄清：要收埋嘅係右上角嗰排掣（「我意思是講這些都收納在「⚙️」」），而「完成次數、時間、現在/目標」不要隱藏 → 已經改返
  - 而家：遊戲畫面右上角嗰排掣最尾多一個「⚙」掣（`#btnControlsGear`，58×58；電話直向 52×56）。開局右上角只見到呢個掣
  - 撳一下：顯示「關音樂」「返回」「自拍」（有嘅遊戲）「暫停／休息」「停止」同語言掣；再撳一下：收埋。每次開始遊戲都由收埋開始（`setControlsGearOpen(false)`）
  - 左上角「完成次數」「時間」「現在／目標」同 v169 一樣，一直顯示
  - Level 3 至 6 所有遊戲都有。另一條流程冇呢個掣，全部掣照舊
  - 只係顯示／收埋（CSS class `controls-open`；語言掣用 `<html data-game-controls>`），冇改計數、計時、偵測
  - 平板直向：語言掣移上少少（top 36px），唔再疊住嗰排掣
  - 要留意：「停止」同「暫停／休息」而家要撳兩下（先撳「⚙」）。休息畫面上面嘅「繼續」掣唔受影響
- 治療師 14/12 再加（未推送，仍然係 v170）：Level 3 維持每 10 下休息；Level 4「可選10或15」
  - Level 3：固定每 10 下（`SHOULDER_REST_EVERY_REPS`）
  - Level 4：預設每 15 下（`SHOULDER_REST_EVERY_REPS_LEVEL4`），設定頁同一格多一行「10 下／15 下」（`SHOULDER_REST_EVERY_CHOICES_LEVEL4`，`state.shoulderRestEvery4`）。呢一行只喺 Level 4 出現
  - 設定頁嗰格嘅標題跟住變：「每 10 下休息」／「每 15 下休息」
  - 聖誕樹 Level 4：一棵樹 10 下。揀 15 下，第一次休息會喺第二棵樹中途（第 15 下）出現，休息完繼續掛
  - 文獻冇直接比較過 10／12／15 下，數字係治療師嘅臨床判斷
- 冇改：任何動作判定門檻；`shoulder-flexion-controller.js`；Level 5／6（聖誕樹 Level 5／6 照舊每 2 分鐘跳舞 30 秒）；另一條流程。
- 測試：新 `tests/v170-shoulder-rest.test.mjs`（29 條，包括「⚙」掣兩條、Level 4 揀 10 下一條、聖誕樹 Level 4 第 15 下休息一條）。舊測試跟住更新：`tests/v143-simple-setup.test.mjs`（設定頁多一格）、`tests/v164-pause-rest-one-button.test.mjs`（嗰排掣由 6 個變 7 個）、`tests/v149-christmas-tree.test.mjs`（Level 3／4 用每 10 下，Level 5／6 保留每 2 分鐘；另加兩條）、`tests/v150-level6-christmas-tree.test.mjs`（一句原文比對）。
- 真瀏覽器（Chromium，模擬動作，1413×653、平板橫向／直向）：九個主題都喺第 10 下之後出休息卡，倒數完返回遊戲；揀 20 秒就休息 20 秒；暫停時倒數停；最後一分鐘冇休息；休息期間舉手唔計數；英文版顯示 "Rest 30 seconds"
  - 聖誕樹：第 10 下砌完棵樹 → 慶祝 → 休息卡＋倒數（角色喺砌好嘅樹前面）→ 新一棵樹。休息期間舉手，「完成次數」冇加（v169 同一個模擬會加 2）。跳舞開始時隻手仲舉緊：放低手嗰刻計返嗰一下；成段都舉住：休息完放低先計，冇重複加分
- 全套測試（14/12 「⚙」改為收埋右上角嗰排掣、Level 4 加 10／15 下之後，重建 dist 再跑）：第一組 297 條（294 通過、3 條一向略過、0 失敗）；第二組 971 條，970 通過，1 條舊測試（`tests/v164-pause-rest-one-button.test.mjs`：數住嗰排掣有 6 個）改為 7 個，之後呢個檔案同 `tests/v143-simple-setup.test.mjs` 24 條重跑全部通過。
- 公開版重建 415 個檔案，`__qa` 0，字眼檢查只得 `localization.js`。
- 對照圖：`ych_rehab_qa_artifacts/v170-qa-shoulder-rest.jpg`（模擬動作資料；未用真鏡頭試過）。
- 已知（冇改）：
  - 「完成次數」可以多過真正舉手次數（v137 舉得高、放低途中會多計一下），所以第一次休息嗰陣個數可能大過 10
  - 聖誕樹：階段開場畫面仲播緊嗰陣舉手，會加分但掛唔到嘢（v169 一樣）
  - 聖誕樹最後 90 秒唔開新樹、只係升星星嗰段冇休息
- 限制：只用模擬動作試過，未喺真人、真鏡頭試。10 下同 20／30 秒係治療師定嘅數。休息畫面未有情境影片（治療師問過，未決定片源）。三張卡通係電腦畫嘅新圖（照住網站原有嘅部門卡通畫），邊張係邊位同事要治療師確認。
- 未推送：v170 只喺本機，等治療師批准。
- 14/12 上晝 8:17 治療師批准（「可以，推送 v170 去正式網站」）：已推送（原始碼 `66272ab`、部署 `0ef204a`），正式網站確認係 v170，首頁、`localization.js` 同三張休息卡通同公開版檔案逐字節一樣，冇頁面錯誤，冇載入失敗。未喺真機試。
