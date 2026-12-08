import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// v161 — background music by theme (therapist's request: she picked the pieces herself).
//   - Sound only. No game rule, detection value, timing or score is touched.
//   - Quiet, and quieter still while an instruction or a praise line is being spoken.
//   - Plays only while the game is being played; stops on pause, rest and at the end, and picks
//     up from the same place afterwards. One part is loaded at a time, after the game has started.
//   - If a file cannot be loaded the game simply has no music (the Christmas tree keeps its own
//     built-in tune in that case).
//   - One switch on the choose-a-game page: 「背景音樂：開／關」, remembered on the device.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = readFileSync(path.join(root, 'service-worker.js'), 'utf8');
const manifest = readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');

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

function load(opts = {}){
  const store = {}, sources = [], fetched = [], gains = [];
  const actx = { currentTime: 10, state: opts.ctxState || 'running', destination: {},
    createBufferSource(){ const s = { buffer: null, started: null, stopped: null, onended: null,
      connect(){}, start(when, from){ s.started = { when, from }; }, stop(t){ s.stopped = t; } }; sources.push(s); return s; },
    createGain(){ const g = { log: [], gain: { setValueAtTime(v){ g.log.push(['set', v]); }, cancelScheduledValues(){}, setTargetAtTime(v){ g.log.push(['to', +v.toFixed(4)]); } }, connect(){} }; gains.push(g); return g; },
    decodeAudioData(b){ return Promise.resolve({ duration: 100, from: b.from }); } };
  const pending = [];
  const sandbox = {
    research: { active: false },
    state: { theme: 'supermarket', running: true, paused: false },
    recoveryPauseActive: false, restPauseActive: false,
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
    document: { hidden: false, getElementById: () => null },
    performance: { now: () => sandbox.nowMs }, nowMs: 1000,
    getAudioCtx: () => { if(opts.noAudio) throw new Error('no audio'); return actx; },
    fetch(url){ fetched.push(url); const bad = opts.missing && opts.missing(url);
      const p = Promise.resolve(bad ? { ok: false } : { ok: true, arrayBuffer: () => Promise.resolve({ from: url }) }); pending.push(p); return p; },
    speaking: false, xmasStep: { kind: 'rep' }, xmasWanted: true,
    xmasBgSpeaking: () => sandbox.speaking,
    xmasBgWanted: step => sandbox.xmasWanted && !!step, xmasCurrentStep: () => sandbox.xmasStep,
    dealText: zh => zh,
    setInterval: () => 1, console,
  };
  vm.createContext(sandbox);
  vm.runInContext(src + '\nthis.api={ THEME_MUSIC_VOL, THEME_MUSIC_DUCK, THEME_MUSIC_GROUPS, THEME_MUSIC_BY_THEME, THEME_MUSIC_GAP_MS, THEME_MUSIC_STORAGE_KEY,' +
    ' themeMusic, themeMusicTick, themeMusicWanted, themeMusicOn, setThemeMusicOn, themeMusicNext, themeMusicCoversXmas, themeMusicGroup };', sandbox);
  const settle = async () => { for(let i = 0; i < 8; i++) await new Promise(r => setImmediate(r)); };
  return { sandbox, api: sandbox.api, actx, sources, gains, fetched, store, settle,
    async play(){ sandbox.api.themeMusicTick(); await settle(); sandbox.api.themeMusicTick(); } };
}

test('v161 release markers', () => {
  assert.ok(sw.includes('const CACHE_VERSION = "fthue-rehab-v161-20261208-theme-music";'));
  assert.ok(html.includes('const LEVEL_APP_BUILD = "v161-20261208-theme-music";'));
  assert.ok(manifest.includes('"start_url": "./index.html?build=v161-20261208-theme-music"'));
  assert.ok(html.includes('perf v161'));
});

test('every game on the choose-a-game pages has a music theme, and every theme has files that ship', () => {
  const m = load(), G = m.api.THEME_MUSIC_GROUPS, T = m.api.THEME_MUSIC_BY_THEME;
  const order = /const THEME_ORDER = \[([^\]]+)\]/.exec(html)[1].match(/'([a-z_]+)'/g).map(s => s.slice(1, -1));
  const l34 = /return xmasSeasonThemes\(\[([^\]]+)\], level\);/.exec(html)[1].match(/'([a-z_]+)'/g).map(s => s.slice(1, -1));
  const l6 = /function level6BaseThemeOrder\(\)\{\s*return \[([^\]]+)\];/.exec(html)[1].match(/'([a-z_]+)'/g).map(s => s.slice(1, -1));
  for(const id of new Set([...order, ...l34, ...l6, 'xmastree', 'bilateral'])) assert.ok(G[T[id]], id + ' has music');
  assert.equal(T.supermarket, 'shop');
  assert.equal(T.xmastree, 'xmas');
  for(const id of ['dimsum', 'chopstick_dimsum', 'mahjong']) assert.equal(T[id], 'tea', id);
  for(const id of ['bowlinglane', 'basketball']) assert.equal(T[id], 'sport', id);
  assert.equal(T.flowers, 'flower');
  for(const id of ['laundry', 'peg_laundry', 'fridge', 'cooking', 'cards', 'tsuenwan']) assert.equal(T[id], 'home', id);
  const dir = path.join(root, 'audio', 'bgm');
  const onDisk = readdirSync(dir).filter(f => f.endsWith('.mp3')).sort();
  const used = [...new Set(Object.values(G).flat())].map(n => n + '.mp3').sort();
  assert.deepEqual(onDisk, used, 'no missing file and no unused file');
  assert.equal(onDisk.length, 16);
  let total = 0;
  for(const f of onDisk){ const n = statSync(path.join(dir, f)).size; total += n; assert.ok(n > 100000 && n < 800000, f + ' is a small file'); }
  assert.ok(total < 9.5 * 1024 * 1024, 'all the music together stays under 9.5 MB');
  for(const g of Object.keys(G)) assert.ok(G[g].length >= 2, g + ' has more than one part, so it is not the same piece over and over');
  assert.equal(G.flower[0], 'flower_scene', 'the piece she liked for the flowers comes first');
});

test('where the music came from is written down beside the files', () => {
  const credits = JSON.parse(readFileSync(path.join(root, 'audio', 'bgm', 'credits.json'), 'utf8'));
  assert.match(credits.note, /Pixabay Content License/);
  assert.equal(credits.tracks.length, 14);
  const files = credits.tracks.flatMap(t => t.files).sort();
  assert.deepEqual(files, readdirSync(path.join(root, 'audio', 'bgm')).filter(f => f.endsWith('.mp3')).sort());
  for(const t of credits.tracks){ assert.ok(t.title && t.by && Number.isInteger(t.pixabayId)); }
  assert.match(credits.tracks.find(t => t.files[0] === 'flower_scene.mp3').edit, /slowed/);
});

test('starts after the game has started, quietly, from the first part for that theme', async () => {
  const m = load();
  assert.equal(m.fetched.length, 0, 'nothing is downloaded before a game is being played');
  m.api.themeMusicTick();
  assert.deepEqual(m.fetched, ['audio/bgm/shop_sale.mp3']);
  assert.equal(m.sources.length, 0, 'not playing until it is ready');
  await m.settle(); m.api.themeMusicTick();
  assert.equal(m.sources.length, 1);
  assert.deepEqual(m.sources[0].started, { when: 0, from: 0 });
  assert.equal(m.sources[0].buffer.from, 'audio/bgm/shop_sale.mp3');
  assert.deepEqual(m.gains[0].log, [['set', 0], ['to', m.api.THEME_MUSIC_VOL]], 'fades in from silence');
  assert.ok(m.api.THEME_MUSIC_VOL <= 0.5 && m.api.THEME_MUSIC_VOL >= 0.2);
  for(let i = 0; i < 20; i++) m.api.themeMusicTick();
  assert.equal(m.sources.length, 1, 'one piece at a time');
  assert.equal(m.fetched.length, 1);
});

test('goes quieter while somebody is speaking, and comes back afterwards', async () => {
  const m = load(); await m.play();
  m.sandbox.speaking = true; m.api.themeMusicTick();
  assert.deepEqual(m.gains[0].log.at(-1), ['to', +(m.api.THEME_MUSIC_VOL * m.api.THEME_MUSIC_DUCK).toFixed(4)]);
  assert.ok(m.api.THEME_MUSIC_DUCK <= 0.4);
  m.sandbox.speaking = false; m.api.themeMusicTick();
  assert.deepEqual(m.gains[0].log.at(-1), ['to', m.api.THEME_MUSIC_VOL]);
  assert.equal(m.sources.length, 1, 'the same piece carries on');
});

test('pause, rest, the stop question, a hidden page: silent; then it carries on from where it stopped', async () => {
  for(const [name, off, on] of [
    ['pause', S => { S.state.paused = true; }, S => { S.state.paused = false; }],
    ['not running', S => { S.state.running = false; }, S => { S.state.running = true; }],
    ['rest', S => { S.restPauseActive = true; }, S => { S.restPauseActive = false; }],
    ['recovery', S => { S.recoveryPauseActive = true; }, S => { S.recoveryPauseActive = false; }],
    ['hidden page', S => { S.document.hidden = true; }, S => { S.document.hidden = false; }],
  ]){
    const m = load(); await m.play();
    m.actx.currentTime += 12;
    off(m.sandbox); m.api.themeMusicTick();
    assert.equal(m.api.themeMusicWanted(), false, name);
    assert.ok(m.sources[0].stopped > m.actx.currentTime, name + ': stopped after a short fade');
    assert.deepEqual(m.gains[0].log.at(-1), ['to', 0], name);
    m.api.themeMusicTick();
    assert.equal(m.sources.length, 1, name + ': stays silent');
    m.actx.currentTime += 30;
    on(m.sandbox); m.api.themeMusicTick();
    assert.equal(m.sources.length, 2, name + ': plays again');
    assert.equal(m.sources[1].started.from, 12, name + ': from where it stopped');
    assert.equal(m.fetched.length, 1, name + ': nothing downloaded again');
  }
});

test('a part that finishes is followed, after a short gap, by the next part for the same theme', async () => {
  const m = load(); await m.play();
  m.sources[0].onended();
  m.api.themeMusicTick();
  assert.deepEqual(m.fetched, ['audio/bgm/shop_sale.mp3', 'audio/bgm/bossa.mp3']);
  await m.settle(); m.api.themeMusicTick();
  assert.equal(m.sources.length, 1, 'a short silence first');
  m.sandbox.nowMs += m.api.THEME_MUSIC_GAP_MS + 1; m.api.themeMusicTick();
  assert.equal(m.sources.length, 2);
  assert.equal(m.sources[1].buffer.from, 'audio/bgm/bossa.mp3');
  assert.equal(m.sources[1].started.from, 0);
  m.sources[1].onended(); m.sandbox.nowMs += 5000; await m.play();
  assert.equal(m.sources[2].buffer.from, 'audio/bgm/shop_sale.mp3', 'then round again');
});

test('the end of a game stops it; the next game starts with the next part; another game gets its own theme', async () => {
  const m = load(); await m.play();
  assert.match(fnSource('endGame'), /try\{ themeMusicNext\(\); \}catch\(_e\)\{\}/);
  m.api.themeMusicNext(); m.sandbox.state.running = false; m.api.themeMusicTick();
  assert.ok(m.sources[0].stopped);
  m.sandbox.state.running = true; await m.play();
  assert.equal(m.sources[1].buffer.from, 'audio/bgm/bossa.mp3');
  m.sandbox.state.theme = 'flowers'; await m.play();
  assert.ok(m.sources[1].stopped, 'the old theme stops');
  assert.equal(m.sources[2].buffer.from, 'audio/bgm/flower_scene.mp3');
  assert.equal(m.sources[2].started.from, 0);
  m.sandbox.state.theme = 'no_such_game'; m.api.themeMusicTick();
  assert.equal(m.api.themeMusicWanted(), false);
  assert.ok(m.sources[2].stopped);
});

test('the switch: off means no music at all, and the choice is remembered', async () => {
  const m = load(); await m.play();
  assert.equal(m.api.themeMusicOn(), true, 'on unless somebody turned it off');
  m.api.setThemeMusicOn(false); m.api.themeMusicTick();
  assert.equal(m.store[m.api.THEME_MUSIC_STORAGE_KEY], 'off');
  assert.ok(m.sources[0].stopped);
  for(let i = 0; i < 5; i++) m.api.themeMusicTick();
  assert.equal(m.sources.length, 1);
  assert.equal(m.api.themeMusicCoversXmas(), true, 'the built-in Christmas tune is switched off with it');
  m.api.setThemeMusicOn(true); m.api.themeMusicTick();
  assert.equal(m.sources.length, 2);
  assert.match(html, /<button class="xmas-season-btn" id="btnThemeMusic" type="button" data-testid="button-theme-music">背景音樂：開<\/button>/);
  assert.match(fnSource('syncThemeMusicButton'), /'背景音樂：開' : '背景音樂：關', on \? 'Background music: On' : 'Background music: Off'/);
  assert.match(fnSource('renderActivityLibrary'), /syncThemeMusicButton\(\);/);
});

test('files that cannot be loaded: no music, no error, and the game carries on', async () => {
  const m = load({ missing: () => true });
  for(let i = 0; i < 30; i++){ m.api.themeMusicTick(); await m.settle(); }
  assert.equal(m.sources.length, 0);
  assert.equal(m.fetched.length, 4, 'each of the two parts is tried twice, then left alone');
  const one = load({ missing: url => url.includes('shop_sale') });
  for(let i = 0; i < 12; i++){ one.api.themeMusicTick(); await one.settle(); }
  assert.equal(one.sources.length, 1, 'one bad file does not silence the theme');
  assert.equal(one.sources[0].buffer.from, 'audio/bgm/bossa.mp3');
  const locked = load({ ctxState: 'suspended' });
  for(let i = 0; i < 5; i++){ locked.api.themeMusicTick(); await locked.settle(); }
  assert.equal(locked.fetched.length, 0, 'sound not unlocked yet: nothing happens');
  const none = load({ noAudio: true });
  assert.doesNotThrow(() => none.api.themeMusicTick());
});

test('Christmas tree: the chosen pieces replace the built-in tune; the built-in tune is the fallback', async () => {
  const m = load(); m.sandbox.state.theme = 'xmastree'; await m.play();
  assert.equal(m.sources[0].buffer.from, 'audio/bgm/xmas_piano.mp3');
  assert.equal(m.api.themeMusicCoversXmas(), true);
  m.sandbox.xmasStep = { kind: 'scene', cut: 'dance' }; m.sandbox.xmasWanted = false; m.api.themeMusicTick();
  assert.ok(m.sources[0].stopped, 'silent in the dance break and at the end, as before');
  const bad = load({ missing: () => true }); bad.sandbox.state.theme = 'xmastree';
  for(let i = 0; i < 30; i++){ bad.api.themeMusicTick(); await bad.settle(); }
  assert.equal(bad.api.themeMusicCoversXmas(), false, 'files not available: the built-in tune plays');
  assert.match(fnSource('xmasBgMusicTick'), /if\(on&&typeof themeMusicCoversXmas==='function'&&themeMusicCoversXmas\(\)\) on=false;/);
});

test('sound only: nothing in the music code touches detection, scoring or timing, and nothing else changed', () => {
  assert.doesNotMatch(src, /PINCH_|PUBLIC_PEG|AUTO_PLACE|AUTO_HANG|ARRIVE_|DIGIFLEX/);
  assert.doesNotMatch(src, /score|addPoint|setHandAt|landmark|confidence/i);
  assert.doesNotMatch(src, /new Audio\(|<audio/);
  for(const keep of ['const PINCH_ENTER', 'const LEVEL6_AUTO_PLACE_MS = 400', 'const LAUNDRY_AUTO_HANG_MS = 400', 'const XMAS_BG_VOL = 0.05, XMAS_BG_DUCK = 0.30',
    'const TEA_SERVE_PICK_K = 1.3', 'const SHOP5_REAL_STAY_MS = 500, SHOP5_REAL_ARRIVE_MS = 200', "const PLAIN_VERB_PEG_HOLD_SOMETIMES = '揸實', PLAIN_VERB_PEG_HOLD_EVERY = 3"]){
    assert.ok(html.includes(keep), keep);
  }
  assert.match(html, /numHands:\s*2/);
  assert.match(html, /runningMode:\s*"VIDEO"/);
  assert.match(sw, /__OFFLINE_ASSETS/);
  if(existsSync(path.join(root, 'dist', 'public', 'offline-assets.js'))){
    const list = readFileSync(path.join(root, 'dist', 'public', 'offline-assets.js'), 'utf8');
    assert.ok(list.includes('"./audio/bgm/shop_sale.mp3"'), 'the music is saved for offline use with everything else');
  }
});
