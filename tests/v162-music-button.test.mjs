import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// v162 — the music switch moves into the game (therapist's request).
//   - Every game starts with music. There is no switch on the home or choose-a-game pages.
//   - While playing, one button in the top row turns it off and on again:「關音樂」/「播音樂」.
//   - Turning it off lasts for that game only; nothing is saved on the device.
//   - The faster pieces (bowling, basketball) play at 80% of the usual level, so nobody is
//     hurried along by them. The other themes are unchanged.
//   - Sound and one button only: no game rule, detection value, timing or score is touched.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = readFileSync(path.join(root, 'service-worker.js'), 'utf8');
const manifest = readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');
const localization = readFileSync(path.join(root, 'localization.js'), 'utf8');

function block(name){
  const a = html.indexOf('/* ' + name + ':start */'), b = html.indexOf('/* ' + name + ':end */');
  assert.ok(a > 0 && b > a, name + ' block is present');
  return html.slice(a, b);
}
function fnSource(name){
  const a = html.indexOf('\nfunction ' + name + '(');
  assert.ok(a > 0, name + ' is present');
  const b = html.indexOf('\n}\n', a);
  return html.slice(a, b + 3);
}
const src = block('v161-theme-music');

function makeButton(){
  const word = { textContent: '關音樂' };
  const cls = new Set(), attrs = { 'aria-pressed': 'true', 'aria-label': '背景音樂' }, handlers = {};
  return { hidden: true, dataset: {}, word, cls, attrs, writes: 0,
    querySelector: sel => (sel === '.music-word' ? word : null),
    classList: { toggle(n, on){ if(on) cls.add(n); else cls.delete(n); } },
    setAttribute(k, v){ attrs[k] = v; this.writes++; },
    addEventListener(type, fn){ handlers[type] = fn; },
    click(){ handlers.click(); } };
}
function load(opts = {}){
  const store = {}, sources = [], gains = [];
  const actx = { currentTime: 10, state: 'running', destination: {},
    createBufferSource(){ const s = { buffer: null, started: null, stopped: null, onended: null,
      connect(){}, start(when, from){ s.started = { when, from }; }, stop(t){ s.stopped = t; } }; sources.push(s); return s; },
    createGain(){ const g = { log: [], gain: { setValueAtTime(v){ g.log.push(['set', v]); }, cancelScheduledValues(){}, setTargetAtTime(v){ g.log.push(['to', +v.toFixed(4)]); } }, connect(){} }; gains.push(g); return g; },
    decodeAudioData(b){ return Promise.resolve({ duration: 100, from: b.from }); } };
  const button = makeButton();
  const sandbox = {
    research: { active: !!opts.otherFlow },
    state: { theme: opts.theme || 'supermarket', running: true, paused: false },
    recoveryPauseActive: false, restPauseActive: false,
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
    document: { hidden: false, getElementById: id => (id === 'btnGameMusic' ? button : null) },
    performance: { now: () => sandbox.nowMs }, nowMs: 1000,
    getAudioCtx: () => actx,
    fetch(url){ return Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve({ from: url }) }); },
    speaking: false,
    xmasBgSpeaking: () => sandbox.speaking,
    xmasBgWanted: step => !!step, xmasCurrentStep: () => ({ kind: 'rep' }),
    dealText: (zh, en) => (opts.english ? en : zh),
    setInterval: () => 1, console,
  };
  vm.createContext(sandbox);
  vm.runInContext(src + '\nthis.api={ THEME_MUSIC_VOL, THEME_MUSIC_DUCK, THEME_MUSIC_GROUP_VOL, THEME_MUSIC_BY_THEME, themeMusic, themeMusicTick, themeMusicOn,' +
    ' setThemeMusicOn, themeMusicNext, themeMusicFresh, themeMusicCoversXmas, syncThemeMusicButton };', sandbox);
  const settle = async () => { for(let i = 0; i < 8; i++) await new Promise(r => setImmediate(r)); };
  return { sandbox, api: sandbox.api, sources, gains, store, button, settle,
    async play(){ sandbox.api.themeMusicTick(); await settle(); sandbox.api.themeMusicTick(); } };
}

test('v162 release markers', () => {
  assert.ok(sw.includes('const CACHE_VERSION = "fthue-rehab-v168-20261210-level6-relax-release";'));
  assert.ok(html.includes('const LEVEL_APP_BUILD = "v168-20261210-level6-relax-release";'));
  assert.ok(manifest.includes('"start_url": "./index.html?build=v168-20261210-level6-relax-release"'));
  assert.ok(html.includes('perf v168'));
});

test('the button is in the game screen, first in the top row; the choose-a-game page has no music switch', () => {
  const a = html.indexOf('<div class="game-controls">'), b = html.indexOf('id="btnGameBack"', a);
  assert.ok(a > 0 && b > a);
  const first = html.slice(a, b);
  assert.match(first, /<button class="game-control-btn music-btn" id="btnGameMusic" type="button" aria-label="背景音樂" aria-pressed="true"\s+data-testid="button-game-music" hidden><span class="music-note" aria-hidden="true">♪<\/span><span class="music-word">關音樂<\/span><\/button>/);
  assert.equal((first.match(/<button/g) || []).length, 2, 'nothing else was put in front of 返回');
  assert.doesNotMatch(html, /id="btnThemeMusic"|背景音樂：開|背景音樂：關|fthue\.themeMusic/);
  assert.doesNotMatch(fnSource('renderActivityLibrary'), /syncThemeMusicButton/);
  assert.doesNotMatch(src, /localStorage|sessionStorage/, 'the choice is not kept on the device');
  for(const line of ["'關音樂':'Stop music',", "'播音樂':'Play music',", "'背景音樂':'Background music',"]) assert.ok(localization.includes(line), line);
});

test('every game starts with music; the button says what a press will do', async () => {
  const m = load(); await m.play();
  assert.equal(m.sources.length, 1);
  assert.equal(m.button.hidden, false);
  assert.equal(m.button.word.textContent, '關音樂');
  assert.equal(m.button.attrs['aria-pressed'], 'true');
  assert.equal(m.button.cls.has('music-off'), false);
  const writes = m.button.writes;
  for(let i = 0; i < 20; i++) m.api.themeMusicTick();
  assert.equal(m.button.writes, writes, 'the page is not rewritten four times a second');
});

test('one press: the music stops at once; another press: it carries on', async () => {
  const m = load(); await m.play();
  m.button.click();
  assert.ok(m.sources[0].stopped, 'stopped by the press itself, not a quarter of a second later');
  assert.equal(m.button.word.textContent, '播音樂');
  assert.equal(m.button.attrs['aria-pressed'], 'false');
  assert.equal(m.button.cls.has('music-off'), true);
  for(let i = 0; i < 10; i++) m.api.themeMusicTick();
  assert.equal(m.sources.length, 1, 'stays off for the rest of the game');
  m.button.click();
  assert.equal(m.sources.length, 2);
  assert.equal(m.sources[1].buffer.from, 'audio/bgm/shop_sale.mp3', 'the same piece');
  assert.equal(m.button.word.textContent, '關音樂');
  assert.deepEqual(m.store, {});
});

test('off lasts for that game only: the next game has music again', async () => {
  const m = load(); await m.play();
  m.button.click();
  assert.equal(m.api.themeMusicOn(), false);
  m.sandbox.state.running = false; m.api.themeMusicNext(); m.api.themeMusicFresh();   // what the end of a game does
  assert.equal(m.api.themeMusicOn(), true);
  assert.equal(m.button.word.textContent, '關音樂');
  m.sandbox.state.running = true; await m.play();
  assert.equal(m.sources.length, 2);
  assert.match(fnSource('endGame'), /themeMusicNext\(\); themeMusicFresh\(\);/);
  const start = html.indexOf('\n  state.running = true;\n  state.paused = false;\n  try{ themeMusicFresh(); }catch(_e){}');
  assert.ok(start > 0, 'and the start of a game sets it on as well');
});

test('the faster pieces play at 80%; the other themes are unchanged', async () => {
  assert.deepEqual({ ...load().api.THEME_MUSIC_GROUP_VOL }, { sport: 0.8 });
  for(const theme of ['bowlinglane', 'basketball', 'bowling']){
    const m = load({ theme }); await m.play();
    const full = +(m.api.THEME_MUSIC_VOL * 0.8).toFixed(4);
    assert.deepEqual(m.gains[0].log, [['set', 0], ['to', full]], theme);
    m.sandbox.speaking = true; m.api.themeMusicTick();
    assert.deepEqual(m.gains[0].log.at(-1), ['to', +(m.api.THEME_MUSIC_VOL * 0.8 * m.api.THEME_MUSIC_DUCK).toFixed(4)], theme + ' still drops for speech');
  }
  for(const theme of ['supermarket', 'dimsum', 'flowers', 'xmastree', 'peg_laundry', 'cooking']){
    const m = load({ theme }); await m.play();
    assert.deepEqual(m.gains[0].log, [['set', 0], ['to', m.api.THEME_MUSIC_VOL]], theme);
  }
  assert.equal(load().api.THEME_MUSIC_VOL, 0.45);
});

test('the button is not shown where there is no music', () => {
  const none = load({ theme: 'no-such-game' }); none.api.themeMusicTick();
  assert.equal(none.button.hidden, true);
  const other = load({ otherFlow: true }); other.api.themeMusicTick();
  assert.equal(other.button.hidden, true, 'the other flow has no music, so no button');
  assert.match(html, /\.game-control-btn\.music-btn\[hidden\]\{ display:none; \}/);
});

test('English wording', async () => {
  const m = load({ english: true }); await m.play();
  assert.equal(m.button.word.textContent, 'Stop music');
  m.button.click();
  assert.equal(m.button.word.textContent, 'Play music');
});

test('narrow upright screens show the note only, so the row still fits and nothing is covered', () => {
  assert.match(html, /@media \(max-width:900px\) and \(orientation:portrait\)\{\n  \.game-control-btn\.music-btn\{ min-width:48px !important; padding:6px 4px; \}\n  \.game-control-btn\.music-btn \.music-word\{ display:none; \}\n  \.game-control-btn\.music-btn \.music-note\{ font-size:1\.5em; margin-right:0; \}\n\}\n@media \(max-width:430px\)\{\n  \.game-control-btn\.music-btn\{ min-width:40px !important; \}\n\}/);
  assert.match(html, /\.game-control-btn\.music-btn\.music-off \.music-note::after\{ content:""; position:absolute;[^}]*transform:rotate\(-45deg\); \}/, 'off shows a slash through the note');
});

test('sound and one button only: nothing else changed', () => {
  assert.doesNotMatch(src, /PINCH_|PUBLIC_PEG|AUTO_PLACE|AUTO_HANG|ARRIVE_|DIGIFLEX/);
  assert.doesNotMatch(src, /score|addPoint|setHandAt|landmark|confidence/i);
  for(const keep of ['const PINCH_ENTER', 'const LEVEL6_AUTO_PLACE_MS = 400', 'const LAUNDRY_AUTO_HANG_MS = 400', 'const XMAS_BG_VOL = 0.05, XMAS_BG_DUCK = 0.30',
    'const TEA_SERVE_PICK_K = 1.3', 'const SHOP5_REAL_STAY_MS = 500, SHOP5_REAL_ARRIVE_MS = 200',
    'THEME_MUSIC_VOL = 0.45, THEME_MUSIC_DUCK = 0.35']){
    assert.ok(html.includes(keep), keep);
  }
  for(const id of ['btnGameBack', 'btnSelfieBackground', 'btnGameRest', 'btnGameStop']) assert.ok(html.includes('id="' + id + '"'), id);
  assert.match(html, /numHands:\s*2/);
  assert.match(html, /runningMode:\s*"VIDEO"/);
});
