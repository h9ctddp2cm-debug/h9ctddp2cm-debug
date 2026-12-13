import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// v164 — "pause" and "rest" are one button (therapist's request).
//   - The top row had「Ⅱ 暫停」and「休息」side by side. They did nearly the same thing, so
//     there is now one button:「暫停／休息」.
//   - A press stops the game and shows the calm rest screen with one large button to carry on.
//   - No reason is asked for a pause or a rest. Only「停止」asks for a reason, as before.
//   - The rest screen no longer shows a clock stuck at 00:00, and the carry-on button's words
//     are large enough to read (they were drawn at the browser's small default size).
//   - No game rule, detection value, timing or score is touched.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const loc = readFileSync(path.join(root, 'localization.js'), 'utf8');
const sw = readFileSync(path.join(root, 'service-worker.js'), 'utf8');
const manifest = readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');

function fnSource(name){
  const a = html.indexOf('\nfunction ' + name + '(');
  assert.ok(a > 0, name + ' is present');
  const b = html.indexOf('\n}\n', a);
  return html.slice(a, b + 3);
}
const controls = html.slice(html.indexOf('<div class="game-controls">'), html.indexOf('<!-- ============ RESULT SCREEN'));

function load(opts = {}){
  const els = {};
  const el = id => els[id] || (els[id] = { id, textContent: id === 'sessionRestCount' ? '00:00' : '', hidden: false,
    classList: { set: new Set(), add(c){ this.set.add(c); }, remove(c){ this.set.delete(c); }, contains(c){ return this.set.has(c); } } });
  const log = [], events = [];
  let clock = 1000;
  const sandbox = {
    document: { getElementById: el },
    state: { paused: false, running: true },
    sessionSafety: { restCount: 0, restStartedAtMs: 0, restTotalSec: 0 },
    research: { active: !!opts.otherFlow, pauseCount: 0 },
    safetyPauseActive: false,
    nowMs: () => clock,
    safetyLog: (type, d) => log.push([type, d]),
    researchLog: (type) => { if(sandbox.research.active) events.push(type); },
    pilotCurrentPhase: () => null,
  };
  vm.createContext(sandbox);
  vm.runInContext('let restPauseActive = false;\n' + fnSource('startRest') + fnSource('endRest')
    + '\nthis.api = { startRest, endRest, resting: () => restPauseActive };', sandbox);
  return { sandbox, api: sandbox.api, el, log, events, wait(ms){ clock += ms; } };
}

test('v164 release markers', () => {
  assert.match(sw, /^const CACHE_VERSION = "fthue-rehab-v170-20261213-shoulder-rest";/);
  assert.ok(html.includes('const LEVEL_APP_BUILD = "v170-20261213-shoulder-rest";'));
  assert.match(manifest, /index\.html\?build=v170-20261213-shoulder-rest/);
  assert.match(html, /perf v170 {2}/);
});

test('the top row has one「暫停／休息」button; the separate pause button is gone', () => {
  assert.equal((controls.match(/<button /g) || []).length, 7);   // v170: plus the gear button that shows or hides the row
  assert.match(controls, /id="btnGameRest" aria-label="暫停或休息"\s+data-testid="button-game-rest">暫停／休息<\/button>/);
  assert.equal(html.includes('btnPause'), false);
  assert.equal(html.includes('Ⅱ 暫停'), false);
  assert.equal(html.includes('pause-active'), false);
  const order = ['btnGameMusic', 'btnGameBack', 'btnSelfieBackground', 'btnCompObserve', 'btnGameRest', 'btnGameStop', 'btnControlsGear'].map(id => controls.indexOf('id="' + id + '"'));
  assert.ok(order.every((at, i) => at > 0 && (i === 0 || at > order[i - 1])), 'the other buttons keep their order');
  assert.match(html, /if\(rest\) rest\.addEventListener\('click', startRest\);/);
});

test('one press stops the game and shows the rest screen; the carry-on button starts it again', () => {
  const m = load();
  m.api.startRest();
  assert.equal(m.sandbox.state.paused, true);
  assert.equal(m.el('sessionRestOverlay').classList.contains('show'), true);
  assert.equal(m.el('sessionRestTitle').textContent, '休息');
  assert.equal(m.el('sessionRestBody').textContent, '放下雙手、放鬆肩膀。');
  m.api.startRest();
  assert.equal(m.sandbox.sessionSafety.restCount, 1, 'a second press while resting counts nothing');
  m.wait(42000);
  m.api.endRest();
  assert.equal(m.sandbox.state.paused, false);
  assert.equal(m.el('sessionRestOverlay').classList.contains('show'), false);
  assert.equal(m.sandbox.sessionSafety.restTotalSec, 42);
  assert.deepEqual(m.log.map(r => r[0]), ['rest_start', 'rest_end']);
  assert.match(html, /resume\.addEventListener\('click', \(\)=>\{ if\(restPauseActive\) endRest\(\); \}\);/);
});

test('no reason is asked for a pause or a rest; only「停止」asks', () => {
  const rest = html.slice(html.indexOf('id="sessionRestOverlay"'), html.indexOf('id="safetyPauseOverlay"'));
  assert.equal((rest.match(/<button /g) || []).length, 1, 'the rest screen has the carry-on button and nothing else to press');
  assert.equal(rest.includes('data-stop-reason'), false);
  assert.doesNotMatch(fnSource('startRest') + fnSource('endRest'), /openStopConfirm|stopReason|confirmStop/);
  const stop = html.slice(html.indexOf('id="stopConfirmOverlay"'), html.indexOf('id="compPanel"'));
  assert.equal((stop.match(/data-stop-reason="/g) || []).length, 5, 'the stop question is unchanged');
  assert.match(html, /if\(stop\) stop\.addEventListener\('click', openStopConfirm\);/);
});

test('the rest screen has no stuck clock, and the carry-on words are large', () => {
  const m = load();
  m.api.startRest();
  assert.equal(m.el('sessionRestCount').hidden, true, 'no 00:00 while resting');
  m.api.endRest();
  assert.equal(m.el('sessionRestCount').hidden, false, 'back for the timed break of the other flow');
  assert.match(fnSource('resetSafetyRuntime'), /restCountEl\.hidden = false;/);
  const btn = html.slice(html.indexOf('id="btnSessionRestResume"'), html.indexOf('繼續訓練</button>'));
  assert.match(btn, /font-family:inherit;font-weight:900;font-size:clamp\(19px,2\.6vw,24px\);line-height:1\.2;/);
  assert.equal(btn.includes('font:900 19px/1.2 inherit'), false, 'that shorthand was not valid, so the words fell back to the small default');
});

test('the other flow still counts each pause, and keeps the rest time', () => {
  const m = load({ otherFlow: true });
  m.api.startRest(); m.wait(10000); m.api.endRest();
  m.api.startRest(); m.wait(5000); m.api.endRest();
  assert.equal(m.sandbox.research.pauseCount, 2);
  assert.equal(m.sandbox.sessionSafety.restCount, 2);
  assert.equal(m.sandbox.sessionSafety.restTotalSec, 15);
  assert.deepEqual(m.events, ['pause', 'resume', 'pause', 'resume']);
  const quiet = load();
  quiet.api.startRest(); quiet.api.endRest();
  assert.equal(quiet.sandbox.research.pauseCount, 0);
  assert.deepEqual(quiet.events, []);
});

test('English wording', () => {
  assert.ok(loc.includes("'暫停／休息':'Pause / Rest',"));
  assert.ok(loc.includes("'暫停或休息':'Pause or rest',"));
  assert.ok(loc.includes("'放下雙手、放鬆肩膀。':'Lower both arms and relax the shoulders.',"));
  assert.ok(loc.includes("'繼續訓練':'Continue training',"));
});

test('buttons and one screen only: nothing else changed', () => {
  for(const keep of ['const PINCH_ENTER', 'const LEVEL6_AUTO_PLACE_MS = 400', 'const LAUNDRY_AUTO_HANG_MS = 400', 'const XMAS_BG_VOL = 0.05, XMAS_BG_DUCK = 0.30',
    'const TEA_SERVE_PICK_K = 1.3', 'const SHOP5_REAL_STAY_MS = 500, SHOP5_REAL_ARRIVE_MS = 200',
    'THEME_MUSIC_VOL = 0.45, THEME_MUSIC_DUCK = 0.35', 'const MAX_HOLD_MS = 30000']){
    assert.ok(html.includes(keep), keep);
  }
  assert.doesNotMatch(fnSource('startRest') + fnSource('endRest'), /score|addPoint|setHandAt|landmark|confidence/i);
  assert.match(html, /numHands:\s*2/);
  assert.match(html, /runningMode:\s*"VIDEO"/);
});
