import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// v154 — therapist feedback after a ward session (7 Dec):
//   "It is always the tracker's problem, not the patient's problem."
//   1. Sentences that point at the patient when the camera loses the hand or
//      the shoulder are removed (screen and voice). Only "the camera is
//      reconnecting" stays, for a camera picture that has really stopped.
//   2. Level 3/4: ready to play on the first camera frame that shows the arm.
//      The reading starts at 0°, never "—". No hold-still step, no pause for a
//      changed sitting posture or a trunk lean. If the arm was not fully down
//      on that first frame, the 0° follows the arm down.
//   3. Level 5/6: the hand is followed again sooner after the camera misses it,
//      and Level 6 is ready 0.1 s after the hand reaches the item.
//   Nothing here makes a movement harder to count.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const api = require(path.join(root, 'shoulder-flexion-controller.js'));
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const controllerSrc = readFileSync(path.join(root, 'shoulder-flexion-controller.js'), 'utf8');
const localization = readFileSync(path.join(root, 'localization.js'), 'utf8');
const sw = readFileSync(path.join(root, 'service-worker.js'), 'utf8');
const manifest = readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');

function fnSource(name){
  const start = html.indexOf('\nfunction ' + name + '(');
  assert.ok(start >= 0, 'function ' + name + ' exists');
  let i = html.indexOf('{', html.indexOf(')', start)), depth = 0;
  for(; i < html.length; i++){
    if(html[i] === '{') depth++;
    else if(html[i] === '}'){ depth--; if(depth === 0) break; }
  }
  return html.slice(start + 1, i + 1);
}

// ------------------------------------------------------------ Level 3/4 core
function pose(angle, { vis = 1, scale = 1, hipDx = 0 } = {}){
  const lm = Array.from({ length: 33 }, () => ({ x: .5, y: .5, visibility: .05 }));
  const sc = v => .5 + (v - .5) * scale;
  const shoulder = { x: sc(.50), y: sc(.30), visibility: vis };
  const rad = angle * Math.PI / 180;
  lm[12] = shoulder;
  lm[14] = { x: shoulder.x + .20 * scale * Math.sin(rad), y: shoulder.y + .20 * scale * Math.cos(rad), visibility: vis };
  lm[16] = { x: shoulder.x + .38 * scale * Math.sin(rad), y: shoulder.y + .38 * scale * Math.cos(rad), visibility: vis };
  lm[11] = { x: sc(.68), y: sc(.30), visibility: vis };
  lm[24] = { x: sc(.50 + hipDx), y: sc(.72), visibility: 1 };
  lm[23] = { x: sc(.68 + hipDx), y: sc(.72), visibility: 1 };
  return lm;
}
function maker(level = '3', target = 40){
  const c = api.createController({ level, smoothAlpha: 1 });
  c.setTarget(target, level);
  let g = 0;
  const feed = (angle, frames = 1, o = {}) => {
    let s;
    for(let i = 0; i < frames; i++){
      g++;
      s = c.update({ lm: o.none ? null : pose(angle, o), side: 'right', imageAspect: 1,
        frameFresh: o.fresh !== false, frameGeneration: g, patientAssist: o.strict !== true,
        frame: { fresh: o.fresh !== false, generation: g, ageMs: o.fresh === false ? 900 : 10,
          reason: o.fresh === false ? 'frame-stale' : 'fresh-decoded-frame' } });
    }
    return s;
  };
  return { c, feed };
}

test('v154 Level 3/4: the first camera frame that shows the arm is ready to play, at 0°', () => {
  for(const level of ['3', '4']){
    const { feed } = maker(level, level === '3' ? 40 : 70);
    const s = feed(25, 1);
    assert.equal(s.calibrated, true, 'Level ' + level);
    assert.equal(s.gameReady, true);
    assert.equal(s.reason, 'ready');
    assert.equal(s.phase, 'outward', 'no "return to the start" or "hold still" step first');
    assert.equal(Math.round(s.estimatedAngle), 0);
    assert.equal(s.progress, 0);
  }
  // the other flow keeps its measured start: 14 steady frames, nothing on the first
  const { feed } = maker('3', 40);
  const first = feed(25, 1, { strict: true });
  assert.equal(first.calibrated, false);
  assert.equal(first.gameReady, false);
  assert.equal(first.estimatedAngle, null);
  assert.equal(feed(25, 13, { strict: true }).calibrated, true);
});

test('v154 Level 3/4: a lift straight after the first frame counts — no waiting', () => {
  const { feed } = maker('3', 40);
  feed(25, 1);
  const up = feed(75, 4);
  assert.ok(up.estimatedAngle > 40, 'reads ' + up.estimatedAngle);
  assert.equal(up.progress, 1);
  assert.equal(up.targetReached, true);
});

test('v154 Level 3/4: the 0° follows the arm down, never up', () => {
  const { feed } = maker('3', 40);
  feed(45, 1);                                  // first seen with the arm already part-way up
  let s = feed(45, 10);
  assert.equal(s.zeroFollowCount, 0, 'holding still does not move the 0°');
  s = feed(60, 10);
  assert.equal(s.zeroFollowCount, 0, 'lifting does not move the 0°');
  const before = s.estimatedAngle;
  assert.ok(before > 10, 'the lift is read against the first frame (' + before + ')');
  s = feed(25, 4);
  assert.equal(s.zeroFollowCount, 0, 'four low frames are not enough (five are needed)');
  s = feed(25, 2);
  assert.equal(s.zeroFollowCount, 1, 'five frames in a row below the 0° move it down');
  assert.equal(Math.round(s.estimatedAngle), 0);
  s = feed(60, 6);
  assert.ok(s.estimatedAngle > before + 10, 'the same lift now reads higher (' + s.estimatedAngle + ' > ' + before + ')');
  // one low frame alone (a camera blip) never moves it
  const b = maker('3', 40);
  b.feed(45, 6); b.feed(20, 1); const t = b.feed(45, 6);
  assert.equal(t.zeroFollowCount, 0);
  assert.deepEqual([api.DEFAULTS && api.DEFAULTS.patientZeroFollowFrames, controllerSrc.includes('patientZeroFollowFrames: 5'), controllerSrc.includes('patientZeroFollowDropDeg: 2')].slice(1), [true, true]);
});

test('v154 Level 3/4: a new sitting posture or a trunk lean never pauses the patient', () => {
  const { feed } = maker('4', 70);
  feed(25, 3);
  let s = feed(25, 8, { scale: 1.8 });           // moved much closer to the camera
  assert.equal(s.reason, 'ready');
  assert.equal(s.gameReady, true);
  assert.equal(s.calibrated, true, 'the 0° already found is kept');
  assert.ok(s.postureAdoptCount >= 1);
  s = feed(25, 8, { scale: 1.8, hipDx: -.15 });  // leaning
  assert.equal(s.reason, 'ready');
  assert.equal(s.gameReady, true);
  assert.equal(s.compensation, 'trunk-lean', 'still noted for the therapist');
  // the other flow still stops on both
  const a = maker('4', 70); a.feed(25, 14, { strict: true });
  assert.equal(a.feed(25, 8, { strict: true, scale: 1.8 }).reason, 'torso-moved/person-changed');
  const b = maker('4', 70); b.feed(25, 14, { strict: true });
  assert.equal(b.feed(25, 8, { strict: true, hipDx: -.15 }).reason, 'movement-safeguard-trunk-lean');
});

test('v154 Level 3/4: a dimmer view of the arm is still followed (patient play only)', () => {
  const { feed } = maker('3', 40);
  feed(25, 1);
  let s = feed(70, 3, { vis: .25 });
  assert.equal(s.reason, 'ready');
  assert.ok(s.estimatedAngle > 30);
  s = feed(70, 2, { vis: .15 });
  assert.equal(s.reason, 'selected-arm-lost', 'below the floor nothing is guessed');
  const k = maker('3', 40); k.feed(25, 14, { strict: true });
  assert.equal(k.feed(25, 2, { strict: true, vis: .25 }).reason, 'selected-arm-lost', 'the other flow keeps 0.35');
  assert.ok(controllerSrc.includes('patientArmVisibility: 0.20'));
});

test('v154 Level 3/4: when the camera misses the arm or a frame is late, what was done is kept', () => {
  const { feed } = maker('3', 40);
  feed(25, 1);
  let s = feed(75, 4);
  const reps = s.repetitions, peak = s.peakEstimatedAngle, est = s.estimatedAngle;
  s = feed(75, 5, { none: true });
  assert.equal(s.calibrated, true, 'no new start position is asked for');
  assert.equal(s.repetitions, reps);
  assert.equal(s.peakEstimatedAngle, peak);
  assert.equal(s.estimatedAngle, est, 'the last reading stays (the screen never drops to "—")');
  s = feed(75, 3, { fresh: false });
  assert.equal(s.calibrated, true);
  s = feed(75, 2);
  assert.equal(s.reason, 'ready');
  assert.equal(s.gameReady, true, 'carries on at once when the arm is seen again');
});

// ------------------------------------------------------------ page source
test('v154 Level 3/4 reading: patients see 0° or the last angle, never "—"', () => {
  assert.ok(html.includes("(research.active ? '—' : patientAngleText)"));
  assert.ok(html.includes("? Math.round(shoulder.estimatedAngle) : 0)+'°';"));
});

test('v154 removed sentences: none of them is left in the page or the translations', () => {
  const gone = ['鏡頭睇唔到隻手，放返入畫面中間', '鏡頭睇唔到膊頭，坐返正中間', '太近鏡頭喇，坐後少少', '太遠喇，坐近少少',
    '試吓用返', '鏡頭睇得唔清楚，隻手定住', '請姑娘幫手校返個鏡頭', '請將手入鏡', '睇唔到隻手', '睇唔到膊頭', '請叫姑娘'];
  for(const g of gone){
    const at = html.indexOf(g);
    // the only allowed mention is the comment that lists what was removed
    if(at >= 0) assert.ok(html.slice(Math.max(0, at - 400), at).includes('v154'), g + ' is still in the page');
    assert.equal(localization.includes(g), false, g + ' is still translated');
  }
  for(const name of ['trackHandCondition', 'trackPoseCondition', 'trackArmRaiseDeg', 'TRACK_HOLD_MS', 'TRACK_ESCALATE_MS', 'TRACK_DROP_COUNT']){
    assert.equal(html.includes(name), false, name + ' is gone');
  }
  const live = fnSource('trackPromptLiveInput');
  assert.ok(live.includes("return { cond:'', ok:true, suppressed, canSpeak:speechCanSay('track') };"));
  assert.equal(/T[1-9]/.test(live), false);
  // the camera-reconnecting sentence and the "I can see you now" sentence went as well
  for(const g of ['鏡頭重新連接緊，等一等', '見到喇，繼續', "chip:'重新連接緊'"]){
    assert.equal(html.includes(g), false, g + ' is still in the page');
    assert.equal(localization.includes(g), false, g + ' is still translated');
  }
  // cooking: a hand the camera cannot follow keeps the normal step label
  const cook = fnSource('cookDigiflexDetect');
  assert.equal(cook.includes('TRACK_PROMPTS'), false);
});

test('v154 calibration page: neutral wording, and the start-anyway button after 3 seconds', () => {
  assert.ok(html.includes("const CALIB_WAIT_TEXT = '鏡頭對準中…';"));
  assert.ok(html.includes("function calibIdleText(){ return research.active ? '尚未偵測' : CALIB_WAIT_TEXT; }"));
  assert.ok(html.includes('const CALIB_FORCE_START_AFTER_MS = 3000;'));
  assert.ok(html.includes("'鏡頭要影到成隻手：部機可以擺遠少少。'"));
  for(const zh of ['鏡頭對準中…', '已重設 · 鏡頭對準中…', '鏡頭重新連接中…', '鏡頭要影到成隻手：部機可以擺遠少少。']){
    assert.ok(localization.includes("'" + zh + "':"), zh + ' has an English line');
  }
});

test('v154 Level 5/6: shorter waits before the hand is followed again; the detection settings are untouched', () => {
  assert.ok(html.includes('const HAND_LOCK_REACQUIRE_MS = 200;'));
  assert.ok(html.includes('const HAND_LOCK_SIZE_FORGET_LONE_MS = 300;'));
  assert.ok(html.includes('const LEVEL6_ARRIVE_ARM_MS = 100;'));
  assert.ok(html.includes('const LEVEL6_QUICK_READY_ARRIVE_MS = 100;'));
  // kept on purpose
  assert.ok(html.includes('const LONE_HAND_ADMIT_MS = 1000;'));
  assert.ok(html.includes('const HAND_LOCK_SIZE_FORGET_MS = 3000;'));
  assert.ok(html.includes('const PUBLIC_LEVEL56_DETECTION_LOST_GRACE_MS = 1500;'));
  assert.ok(html.includes('const PUBLIC_GAME_WORK_INTERVAL_MS = 1000 / 30;'));
  assert.ok(html.includes('const PUBLIC_CANVAS_MAX_EDGE = 1600;'));
  assert.match(html, /numHands:\s*2/);
  assert.match(html, /runningMode:\s*"VIDEO"/);
  assert.match(html, /minHandDetectionConfidence:\s*0\.20/);
  assert.match(html, /minHandPresenceConfidence:\s*0\.18/);
  assert.match(html, /minTrackingConfidence:\s*0\.18/);
});

test('v154 release markers', () => {
  assert.ok(sw.includes('const CACHE_VERSION = "fthue-rehab-v168-20261210-level6-relax-release";'));
  assert.ok(html.includes('const LEVEL_APP_BUILD = "v168-20261210-level6-relax-release";'));
  assert.ok(manifest.includes('"start_url": "./index.html?build=v168-20261210-level6-relax-release"'));
  assert.ok(html.includes('perf v168'));
});

// ------------------------------------------------------------ browser
let browser;
before(async () => {
  try{ const { chromium } = await import('playwright'); browser = await chromium.launch(); }
  catch(error){ browser = null; console.warn('playwright unavailable; v154 browser tests skipped:', error.message); }
});
after(async () => { if(browser) await browser.close(); });

async function openPage(viewport = { width: 1413, height: 653 }){
  const context = await browser.newContext({ viewport });
  await context.addInitScript(() => {
    window.__said = [];
    try{
      const s = window.speechSynthesis;
      s.speak = u => { window.__said.push(u.text); setTimeout(() => { try{ u.onend && u.onend({}); }catch(e){} }, 0); };
      s.cancel = () => {};
    }catch(e){}
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__qa && typeof window.__qa.startGame === 'function');
  return { context, page, errors };
}
const BLAME = /睇唔到|太近|太遠|定住|姑娘|用返|偵測|入鏡/;

for(const level of ['3', '4']){
  test(`browser v154 Level ${level}: the reading is 0° from the start, counts the first lift, and never shows "—" when the elbow is hidden`, async t => {
    if(!browser) return t.skip('playwright unavailable');
    const { context, page, errors } = await openPage();
    const r = await page.evaluate(async level => {
      const q = window.__qa, out = {};
      q.startGame({ level, theme: 'supermarket', duration: 600, affectedSide: 'right' });
      await new Promise(res => setTimeout(res, 300));
      const read = () => document.getElementById('level4FlexedEndpoint').textContent;
      const step = spec => { q.setShoulderPose({ frames: 1, ...spec }); window.advanceTime(33, 1); };
      const arm = deg => { const rad = deg * Math.PI / 180; return { shoulder: { x: .45, y: .30 }, elbow: { x: .45 + .18 * Math.sin(rad), y: .30 + .18 * Math.cos(rad) } }; };
      out.beforeAnyPose = read();
      step(arm(0)); out.afterOneFrame = read();
      out.stateOne = (s => ({ ready: s.gameReady, calibrated: s.calibrated, phase: s.phase }))(q.shoulderFlexionState());
      for(let i = 0; i < 6; i++) step(arm(80));
      out.lifted = read();
      for(let i = 0; i < 10; i++) step({ ...arm(80), missing: ['elbow'] });
      out.elbowHidden = read();
      out.statusBarShown = getComputedStyle(document.getElementById('statusBar')).display !== 'none';
      out.progressShown = (e => !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 1)(document.getElementById('level4AutoProgress'));
      out.said = window.__said.slice();
      return out;
    }, level);
    await context.close();
    assert.deepEqual(errors, []);
    assert.equal(r.beforeAnyPose, '0°', 'before the camera has seen anyone');
    assert.equal(r.afterOneFrame, '0°');
    assert.deepEqual(r.stateOne, { ready: true, calibrated: true, phase: 'outward' });
    assert.match(r.lifted, /^\d+°$/);
    assert.ok(parseInt(r.lifted, 10) >= 40, 'the lift right after the first frame is read (' + r.lifted + ')');
    assert.match(r.elbowHidden, /^\d+°$/, 'never "—"');
    assert.equal(r.statusBarShown, false);
    assert.equal(r.progressShown, false);
    assert.deepEqual(r.said.filter(x => BLAME.test(x)), []);
  });
}

test('browser v154 Level 5 and Level 6 (six games): 20 seconds without a hand in view — no chip, no sentence, no pause, no error', async t => {
  if(!browser) return t.skip('playwright unavailable');
  const games = [
    ['L5 dim sum', { level: '5', theme: 'dimsum' }],
    ['L5 laundry', { level: '5', theme: 'laundry' }],
    ['L6 flowers', { level: '67', level6Task: 'flowers' }],
    ['L6 cooking', { level: '67', theme: 'cooking' }],
    ['L6 peg', { level: '67', level6Task: 'peg' }],
    ['L6 chopsticks', { level: '67', theme: 'chopstick_dimsum' }],
  ];
  for(const [name, start] of games){
    const { context, page, errors } = await openPage();
    const r = await page.evaluate(async start => {
      const q = window.__qa;
      q.startGame({ duration: 600, affectedSide: 'right', ...start });
      await new Promise(res => setTimeout(res, 300));
      q.trackPrompt('live'); q.trackPromptSkipGrace();
      window.__said.length = 0;
      for(let i = 0; i < 200; i++){
        if(start.level === '67') q.setLevel6ToolFrame({ noHand: true, stepMs: 100 }); else window.advanceTime(100, 1);
        q.trackPromptTick();
        if(i % 25 === 24) await new Promise(res => setTimeout(res, 5));
      }
      const chip = document.getElementById('trackChip');
      const st = q.state();
      return { chipHidden: chip.hidden, chipText: chip.textContent, running: st.running, paused: st.paused,
        statusShown: getComputedStyle(document.getElementById('statusBar')).display !== 'none', said: window.__said.slice() };
    }, start);
    await context.close();
    assert.deepEqual(errors, [], name);
    assert.equal(r.chipHidden, true, name + ': no chip (' + r.chipText + ')');
    assert.equal(r.running, true, name);
    assert.equal(r.paused, false, name);
    assert.equal(r.statusShown, false, name);
    assert.deepEqual(r.said.filter(x => BLAME.test(x)), [], name);
  }
});

test('browser v154 calibration page: waiting text is "鏡頭對準中…" (patients never read "尚未偵測")', async t => {
  if(!browser) return t.skip('playwright unavailable');
  const { context, page, errors } = await openPage({ width: 1180, height: 820 });
  const r = await page.evaluate(() => {
    const q = window.__qa, out = {};
    q.selectLevel('67'); q.selectLevel6Task('peg');
    document.getElementById('btnRecalibrate').click();
    out.afterReset = document.getElementById('pixelCount').textContent;
    return out;
  });
  await context.close();
  assert.deepEqual(errors, []);
  assert.equal(r.afterReset, '已重設 · 鏡頭對準中…');
});

test('v154 calibration page: what the waiting line can say in patient play', () => {
  // run the real function with patient play on / off
  const src = fnSource('calibNotDetectedText');
  const make = (active, diag, level) => new Function('research', 'handAdmitDiag', 'state', 'isLevel6', 'calibStall', 'CALIB_WAIT_TEXT',
    src + '; return calibNotDetectedText;')({ active }, diag, { level }, () => level === '67', { busy: false }, '鏡頭對準中…');
  const diags = [{ hands: 0, path: '', check: 'on' }, { hands: 1, path: 'size', check: 'on' }, { hands: 1, path: 'far', check: 'on' },
    { hands: 1, path: '', check: 'on' }, { hands: 1, path: '', check: 'off' }];
  const seen = new Set();
  for(const level of ['3', '5', '67']) for(const d of diags) for(const reason of ['no-hand-detected', 'affected-hand-not-detected']){
    for(const frame of [null, { fresh: true }, { fresh: false }]){
      const text = make(false, d, level)({ reason }, frame);
      seen.add(text);
      assert.equal(/尚未偵測|未見到手|請|保持距離|回到原位|入鏡/.test(text), false, text);
    }
  }
  assert.deepEqual([...seen].sort(), ['鏡頭對準中…', '鏡頭對準中…（可將「左右手檢查」設為「關」）', '鏡頭重新連接中…'].sort());
  // the other flow keeps its own wording
  assert.equal(make(true, diags[0], '5')({ reason: 'no-hand-detected' }, null), '尚未偵測 · 未見到手，請將手放入畫面');
});

test('browser v154 Level 6: a hand with an unclear left/right label is followed when the only other hand is clearly the other side', async t => {
  if(!browser) return t.skip('playwright unavailable');
  const { context, page, errors } = await openPage({ width: 1180, height: 820 });
  const r = await page.evaluate(() => {
    const q = window.__qa, out = {};
    const frame = (gesture, count, extra = {}) => { for(let i = 0; i < count; i++) q.setLevel6ToolFrame({ gesture, stepMs: 120, ...extra }); };
    const start = () => q.startGame({ level: '67', level6Task: 'flowers', duration: 60, affectedSide: 'right' });
    start(); frame('open', 5); frame('open', 1, { noHand: true, stepMs: 1600 });
    frame('open', 3, { handSide: 'missing', secondHand: 'left' });
    out.unlabelledWithClearOther = q.level6ToolState().handDetected;
    start(); frame('open', 5); frame('open', 1, { noHand: true, stepMs: 1600 });
    frame('open', 3, { handednessConfidence: .30, secondHand: 'left' });
    out.unsureWithClearOther = q.level6ToolState().handDetected;
    // two unclear hands: nothing is guessed
    start(); frame('open', 5); frame('open', 1, { noHand: true, stepMs: 1600 });
    frame('open', 3, { handSide: 'missing', secondHand: 'left', secondHandConfidence: .60 });
    out.bothUnclear = q.level6ToolState().handDetected;
    // two hands that are both clearly the other side: never followed
    start(); frame('open', 5); frame('open', 1, { noHand: true, stepMs: 1600 });
    frame('open', 17, { handSide: 'left', secondHand: 'left', stepMs: 100 });
    out.bothOther = q.level6ToolState().handDetected;
    return out;
  });
  await context.close();
  assert.deepEqual(errors, []);
  assert.equal(r.unlabelledWithClearOther, true);
  assert.equal(r.unsureWithClearOther, true);
  assert.equal(r.bothUnclear, false);
  assert.equal(r.bothOther, false);
});

// ------------------------------------------------------------ a let-go that lands nowhere
test('v154 source: flowers and laundry baskets — a let-go outside the target is quiet (no "try again", no mark, no voice)', () => {
  assert.match(html, /function flowersQuietMiss\(\)\{ return !research\.active; \}/);
  const fu = fnSource('flowersUpdate');
  const at = fu.indexOf('} else if(p){');
  assert.ok(at > 0);
  const miss = fu.slice(at, fu.indexOf('if(p){', at + 14));
  const quiet = miss.slice(miss.indexOf('if(flowersQuietMiss())'), miss.indexOf('else{'));
  assert.match(quiet, /flowers\.msg = '';/);
  assert.doesNotMatch(quiet, /totalWrong|speakCantonese|再試/);
  const moved = fu.slice(fu.indexOf('} else if(existing && flowers.moveOrigin){'), at);
  assert.match(moved, /if\(flowersQuietMiss\(\)\) flowers\.msg = '';/);
  const lu = fnSource('laundryUpdate');
  const q0 = lu.indexOf('} else if(!b && !research.active){');
  assert.ok(q0 > 0, 'laundry: outside every basket has its own quiet branch');
  const lq = lu.slice(q0, lu.indexOf('} else {', q0));
  assert.match(lq, /g\.x = g\.baseX; g\.y = g\.baseY;/);
  assert.match(lq, /laundry\.msg = '';/);
  assert.doesNotMatch(lq, /score|totalWrong|laundry\.wrong|triggerFeedback|speakCantonese/);
  // a garment put into a basket of another colour is still told where it goes
  assert.match(lu.slice(lu.indexOf('} else {', q0)), /放去' \+ LAUNDRY_COLORS\[g\.color\]\.name \+ '籃。'/);
});

test('browser v154 Level 6 flowers: a flower let go away from the planter goes back quietly — nothing counted, nothing said', async t => {
  if(!browser) return t.skip('playwright unavailable');
  const { context, page, errors } = await openPage({ width: 1180, height: 820 });
  const r = await page.evaluate(() => {
    const q = window.__qa, SCALE = 0.2597;
    q.startGame({ level: '67', level6Task: 'flowers', duration: 900, affectedSide: 'right' });
    const l = q.level67Layout(), W = l.canvas.width, H = l.canvas.height;
    const gap = { closed: 0.42 * SCALE, open: 0.85 * SCALE };
    const walk = (p, posture, frames) => {
      for(let i = 0; i < frames; i++) q.setLevel6ToolFrame({ stepMs: 33, poseMissing: ['shoulder', 'elbow', 'wrist'],
        nx: p.x / W, ny: p.y / H, gesture: posture, apertures: { index: gap[posture], middle: gap[posture] } });
    };
    const from = q.flowers.state().palette[1], away = { x: from.x - 90, y: from.y + 45 };
    walk(from, 'open', 16); walk(from, 'closed', 18);
    const held = !!q.level6ToolState().held;
    window.__said.length = 0;
    walk({ x: (from.x + away.x) / 2, y: (from.y + away.y) / 2 }, 'closed', 5);
    walk(away, 'closed', 8);
    walk(away, 'open', 36);
    const st = q.state();
    return { held, heldAfter: !!q.level6ToolState().held, placed: q.flowers.state().placed, totalWrong: st.totalWrong, wrong: st.wrongCount,
      text: document.body.innerText, said: window.__said.slice() };
  });
  await context.close();
  assert.deepEqual(errors, []);
  assert.equal(r.held, true, 'the flower was picked up');
  assert.equal(r.heldAfter, false);
  assert.equal(r.placed, 0);
  assert.ok(!r.totalWrong, 'not counted as a mistake (' + r.totalWrong + ')');
  assert.ok(!r.wrong);
  assert.doesNotMatch(r.text, /再試一次|未放到/);
  assert.deepEqual(r.said, []);
});

// ------------------------------------------------------------ an item put in the wrong place
test('v154 source: in patient play a wrong placement has no buzzer, no big cross, no points taken away and no pause', () => {
  assert.match(html, /function gentleWrongFeedback\(\)\{ return !research\.active; \}/);
  assert.match(fnSource('playWrongSound'), /^function playWrongSound\(\)\{\n  if\(gentleWrongFeedback\(\)\) return;/);
  assert.match(fnSource('triggerFeedback'), /else if\(gentleWrongFeedback\(\)\) showKeepGoing\(\);\n  else \{ playWrongSound\(\); showFeedback\(false\); \}/);
  // instead: one cheering line in the middle of the screen, also read aloud
  assert.match(html, /const KEEP_GOING_LINES = \['繼續加油！','繼續努力！'\];/);
  assert.match(html, /<div id="keepGoingOverlay" aria-hidden="true"><span><\/span><\/div>/);
  assert.match(fnSource('showKeepGoing'), /speakCantonese\(line, \{priority:'correct'\}\);/);
  assert.match(localization, /'繼續加油！':'Keep going!',/);
  assert.match(localization, /'繼續努力！':'Keep it up!',/);
  // the "where it goes" line stays on the screen; in patient play only the cheer is read
  assert.match(fnSource('laundryUpdate'), /if\(!gentleWrongFeedback\(\)\) speakCantonese\(laundry\.msg, \{priority:'correct'\}\);/);
  assert.equal(html.split('if(!gentleWrongFeedback()) score = Math.max(0, score - 3);').length - 1, 4);
  assert.doesNotMatch(html.replace(/if\(!gentleWrongFeedback\(\)\) score = Math\.max\(0, score - 3\);/g, ''), /score = Math\.max\(0, score - 3\)/);
  assert.equal(html.split('if(wrongStreak >= 5 && !gentleWrongFeedback()){ triggerRecoveryPause(); }').length - 1, 2);
  assert.doesNotMatch(html, /if\(wrongStreak >= 5\)\{ triggerRecoveryPause\(\); \}/);
  // the right answer is still celebrated exactly as before
  assert.match(fnSource('triggerFeedback'), /if\(correct\)\{ if\(!isXmasAnyGame\(\)\) playCorrectSound\(\); if\(!isDealTableTheme\(\)\) showFeedback\(true\); \}/);
});

test('browser v154 Level 5 dim sum: six items put on the wrong plate — "繼續加油／繼續努力" instead of a cross, no points lost, no pause, and the next right one still scores', async t => {
  if(!browser) return t.skip('playwright unavailable');
  const { context, page, errors } = await openPage();
  const r = await page.evaluate(async () => {
    const q = window.__qa;
    q.startGame({ level: '5', theme: 'dimsum', duration: 900, affectedSide: 'right' });
    await new Promise(res => setTimeout(res, 500));
    window.requestAnimationFrame = () => 0;
    const step = (x, y, fist, n) => { for(let i = 0; i < n; i++){ q.setHandAt(x, y, fist, !fist); window.advanceTime(33, 1); } };
    const cross = () => { const el = document.getElementById('feedbackOverlay'); return el.style.display === 'flex' && el.textContent === '✕'; };
    const out = { crossSeen: false, wrongDrops: 0, cheers: [] };
    const cheer = () => { const el = document.getElementById('keepGoingOverlay'); return getComputedStyle(el).display === 'flex' ? el.textContent : ''; };
    // one right placement first, so there are points that could be taken away
    const carry = right => {
      const st = q.state(), it = st.items[0];
      const tg = st.targets.find(g => right ? g.type === it.type : g.type !== it.type);
      if(!tg) return false;
      step(it.x, it.y, false, 14); step(it.x, it.y, true, 14);
      step(tg.x, tg.y, true, 10); step(tg.x, tg.y, false, 24);
      if(cross()) out.crossSeen = true;
      out.cheers.push(cheer());
      return true;
    };
    carry(true);
    out.cheerOnRight = out.cheers.pop(); window.__said.length = 0;
    out.scoreAfterRight = q.state().score; out.correctAfterRight = q.state().correctCount;
    const wrong0 = q.state().wrongCount;
    for(let i = 0; i < 6; i++){
      if(carry(false)) out.wrongDrops++;
      await new Promise(res => setTimeout(res, 1700));   // real time: the line waits for the sentence being read, then is read
      window.advanceTime(900, 30);
    }
    const s = q.state();
    out.wrongCounted = s.wrongCount - wrong0; out.scoreAfterWrong = s.score; out.running = s.running; out.paused = s.paused;
    out.pauseScreen = /慢慢來/.test(document.body.innerText);
    out.said = window.__said.slice();
    carry(true);
    out.correctAtEnd = q.state().correctCount; out.scoreAtEnd = q.state().score;
    return out;
  });
  await context.close();
  assert.deepEqual(errors, []);
  assert.equal(r.correctAfterRight, 1);
  assert.equal(r.wrongDrops, 6);
  assert.ok(r.wrongCounted >= 5, 'the wrong placements really happened (' + r.wrongCounted + ')');
  assert.equal(r.scoreAfterWrong, r.scoreAfterRight, 'no points taken away');
  assert.equal(r.crossSeen, false);
  assert.equal(r.cheerOnRight, '', 'a right placement keeps its own praise');
  assert.deepEqual(r.cheers.slice(0, 6), ['繼續加油！', '繼續努力！', '繼續加油！', '繼續努力！', '繼續加油！', '繼續努力！']);
  assert.equal(r.said.filter(x => /^繼續(加油|努力)！$/.test(x)).length, 6, 'each one is read aloud: ' + r.said.join(' | '));
  assert.equal(r.running, true);
  assert.equal(r.paused, false);
  assert.equal(r.pauseScreen, false);
  assert.equal(r.correctAtEnd, 2);
  assert.ok(r.scoreAtEnd > r.scoreAfterWrong);
});

// ------------------------------------------------------------ names chosen by the therapist
test('browser v154 settings: Level 5 dim sum is 飲茶 / 點心分類, Level 5 laundry is 晾衫 / 衣物分類; Level 6 chopsticks is 飲茶 / 夾點心; names only, same starting choice', async t => {
  if(!browser) return t.skip('playwright unavailable');
  const { context, page, errors } = await openPage();
  const r = await page.evaluate(async () => {
    const q = window.__qa, wait = ms => new Promise(res => setTimeout(res, ms));
    const names = sel => [...document.querySelectorAll(sel)].map(b => b.childNodes[0].nodeType === 3 && b.childNodes[0].textContent.trim()
      ? b.childNodes[0].textContent.trim() : b.querySelector('span').textContent.trim());
    const out = {};
    q.selectLevel('5'); await wait(150); q.selectActivity('dimsum'); await wait(150);
    out.dimsum5 = names('#dimsumServeOptions [data-dimsum-serve]');
    out.dimsum5Preview = document.getElementById('preview-dimsum-serve').textContent;
    document.querySelector('#dimsumServeOptions [data-dimsum-serve="teahouse"]').click(); await wait(100);
    out.dimsum5PreviewTea = document.getElementById('preview-dimsum-serve').textContent;
    document.querySelector('#dimsumServeOptions [data-dimsum-serve="classic"]').click(); await wait(100);
    q.selectActivity('laundry'); await wait(150);
    out.laundry5 = names('#laundry5PlayOptions [data-laundry5-play]');
    out.laundry5Preview = document.getElementById('preview-laundry5-play').textContent;
    document.querySelector('#laundry5PlayOptions [data-laundry5-play="story"]').click(); await wait(100);
    out.laundry5PreviewStory = document.getElementById('preview-laundry5-play').textContent;
    document.querySelector('#laundry5PlayOptions [data-laundry5-play="colour"]').click(); await wait(100);
    q.selectLevel('67'); await wait(150); q.selectActivity('chopstick_dimsum'); await wait(150);
    out.dimsum6 = names('#dimsumServeOptions [data-dimsum-serve]');
    out.dimsum6Preview = document.getElementById('preview-dimsum-serve').textContent;
    document.querySelector('#dimsumServeOptions [data-dimsum-serve="teahouse"]').click(); await wait(100);
    out.dimsum6PreviewTea = document.getElementById('preview-dimsum-serve').textContent;
    document.querySelector('#dimsumServeOptions [data-dimsum-serve="classic"]').click(); await wait(100);
    out.selectedAtStart = [document.querySelector('#dimsumServeOptions .selected').dataset.dimsumServe];
    q.selectLevel('5'); await wait(150); q.selectActivity('laundry'); await wait(150);
    out.selectedAtStart.push(document.querySelector('#laundry5PlayOptions .selected').dataset.laundry5Play);
    // the cards carry the names only: no small print, no "（預設）"
    out.smallPrint = document.querySelectorAll('#dimsumServeCard small, #laundry5PlayCard small').length;
    out.cardText = document.getElementById('dimsumServeCard').textContent + document.getElementById('laundry5PlayCard').textContent;
    out.headings = ['dimsumServeCard', 'laundry5PlayCard'].map(id => document.querySelector('#' + id + ' h2 span').textContent);
    // what is chosen at the start is unchanged
    q.showScreen('start');
    return out;
  });
  await context.close();
  assert.deepEqual(errors, []);
  assert.deepEqual(r.dimsum5, ['飲茶', '點心分類']);   // the order the therapist listed
  assert.equal(r.dimsum5Preview, '點心分類');
  assert.equal(r.dimsum5PreviewTea, '飲茶');
  assert.deepEqual(r.laundry5, ['晾衫', '衣物分類']);
  assert.equal(r.laundry5Preview, '衣物分類');
  assert.equal(r.laundry5PreviewStory, '晾衫');
  assert.deepEqual(r.dimsum6, ['飲茶', '夾點心']);
  assert.equal(r.dimsum6Preview, '夾點心');
  assert.equal(r.dimsum6PreviewTea, '飲茶');
  assert.deepEqual(r.selectedAtStart, ['classic', 'colour']);
  assert.equal(r.smallPrint, 0);
  assert.ok(!r.cardText.includes('（預設）'));
  assert.deepEqual(r.headings, ['點心', '洗衫']);   // the card headings carry no "玩法"
  assert.ok(!r.cardText.includes('玩法'));
  assert.match(html, /\n  dimsumServe: false, \/\/ v153/);
  assert.match(html, /laundry5Story:\s*false/);
});
