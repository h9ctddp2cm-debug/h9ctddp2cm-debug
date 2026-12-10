import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// v163 — the「自拍」button is shown only where it does something (therapist's request).
//   - Some games paint the whole screen (Hong Kong tour, the laundry stories, the tea house,
//     egg fried rice). The camera picture is behind the painting, so pressing「自拍」changed
//     nothing there. Those games no longer show the button.
//   - The button was also meant to be hidden in games that never use the camera picture
//     (bowling, supermarket, cards, ...), but the page style kept it on screen. Fixed.
//   - Games where the player really can see themselves keep the button exactly as before:
//     flowers, dim sum sorting, laundry sorting, chopsticks (simple), the older peg hanger layout.
//   - One button only: no game rule, detection value, timing or score is touched, and the
//     white background setting is unchanged.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = readFileSync(path.join(root, 'service-worker.js'), 'utf8');
const manifest = readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');

function fnSource(name){
  const a = html.indexOf('\nfunction ' + name + '(');
  assert.ok(a > 0, name + ' is present');
  const b = html.indexOf('\n}\n', a);
  return html.slice(a, b + 3);
}
function oneLine(name){
  const a = html.indexOf('\nfunction ' + name + '(');
  assert.ok(a > 0, name + ' is present');
  return html.slice(a, html.indexOf('\n', a + 1) + 1);
}
const src = ['usesCameraViewBackground', 'gameSceneCoversCameraView', 'selfieButtonUseful', 'syncGameBackgroundMode',
  'isPhotoCardTheme', 'isLaundryPegStoryGame', 'isLaundry5PlayChoice', 'isLaundryStory5Game', 'isLaundryCarryStoryGame', 'isDimsumServeChoice'].map(fnSource).join('\n') +
  ['isTeahouseDimsumMode', 'isLaundryStoryTheme', 'isTeaServeGame'].map(oneLine).join('');

function load(st, opts = {}){
  const classes = new Set(), attrs = {};
  const button = { hidden: false, textContent: '自拍', setAttribute(k, v){ attrs[k] = v; } };
  const stage = { classList: { toggle(n, on){ if(on) classes.add(n); else classes.delete(n); } } };
  const sandbox = {
    research: { active: !!opts.otherFlow },
    state: Object.assign({ level: '5', theme: 'flowers', selfieMode: false, dimsumSceneMode: 'teahouse', dimsumServe: false, laundry5Story: false, laundryPegStory: true }, st),
    HK_CARDS: opts.noCards ? [] : [1, 2, 3],
    isShoulderFlexionLevel: () => sandbox.state.level === '3' || sandbox.state.level === '4',
    document: { querySelector: () => stage, getElementById: id => (id === 'btnSelfieBackground' ? button : null) },
  };
  vm.createContext(sandbox);
  vm.runInContext(src + '\nthis.api={ usesCameraViewBackground, gameSceneCoversCameraView, selfieButtonUseful, syncGameBackgroundMode };', sandbox);
  sandbox.api.syncGameBackgroundMode();
  return { api: sandbox.api, state: sandbox.state, button, classes, attrs };
}

test('v163 release markers', () => {
  assert.ok(sw.includes('const CACHE_VERSION = "fthue-rehab-v168-20261210-level6-relax-release";'));
  assert.ok(html.includes('const LEVEL_APP_BUILD = "v168-20261210-level6-relax-release";'));
  assert.ok(manifest.includes('"start_url": "./index.html?build=v168-20261210-level6-relax-release"'));
  assert.ok(html.includes('perf v168'));
});

const SEE_YOURSELF = [
  ['Level 5 flowers', { level: '5', theme: 'flowers' }],
  ['Level 6 flowers', { level: '67', theme: 'flowers' }],
  ['Level 5 dim sum sorting', { level: '5', theme: 'dimsum' }],
  ['Level 5 laundry sorting', { level: '5', theme: 'laundry' }],
  ['Level 6 chopsticks, simple', { level: '67', theme: 'chopstick_dimsum' }],
  ['Level 6 peg, older hanger layout', { level: '67', theme: 'peg_laundry', laundryPegStory: false }],
  ['Level 3 dim sum, camera view', { level: '3', theme: 'dimsum', dimsumSceneMode: 'camera' }],
];
const PAINTED = [
  ['Level 3 Hong Kong tour', { level: '3', theme: 'tsuenwan' }],
  ['Level 4 Hong Kong tour', { level: '4', theme: 'tsuenwan' }],
  ['Level 3 laundry story', { level: '3', theme: 'laundry' }],
  ['Level 5 laundry story', { level: '5', theme: 'laundry', laundry5Story: true }],
  ['Level 6 peg laundry story', { level: '67', theme: 'peg_laundry' }],
  ['Level 5 tea house', { level: '5', theme: 'dimsum', dimsumServe: true }],
  ['Level 6 chopsticks tea house', { level: '67', theme: 'chopstick_dimsum', dimsumServe: true }],
  ['Level 6 egg fried rice', { level: '67', theme: 'cooking' }],
];
const NO_CAMERA_PICTURE = [
  ['Level 3 supermarket', { level: '3', theme: 'supermarket' }], ['Level 5 supermarket', { level: '5', theme: 'supermarket' }],
  ['bowling', { level: '3', theme: 'bowlinglane' }], ['basketball', { level: '4', theme: 'basketball' }],
  ['Level 3 tea house', { level: '3', theme: 'dimsum' }], ['cards', { level: '5', theme: 'cards' }], ['mahjong', { level: '67', theme: 'mahjong' }],
  ['fridge', { level: '5', theme: 'fridge' }], ['Christmas tree', { level: '67', theme: 'xmastree' }],
];

test('games where the player can see themselves keep the button, and it works as before', () => {
  for(const [name, st] of SEE_YOURSELF){
    const m = load(st);
    assert.equal(m.button.hidden, false, name);
    assert.equal(m.button.textContent, '自拍', name);
    assert.ok(m.classes.has('white-game-background') && !m.classes.has('selfie-game-background'), name + ' starts on white');
    m.state.selfieMode = true; m.api.syncGameBackgroundMode();
    assert.ok(m.classes.has('selfie-game-background') && !m.classes.has('white-game-background'), name + ' shows the camera picture');
    assert.equal(m.button.textContent, '白色背景', name);
    assert.equal(m.attrs['aria-pressed'], 'true', name);
  }
});

test('games that paint the whole screen do not show the button; the white background stays', () => {
  for(const [name, st] of PAINTED){
    const m = load(st);
    assert.equal(m.button.hidden, true, name);
    assert.equal(m.api.usesCameraViewBackground(), true, name + ': background setting unchanged');
    assert.ok(m.classes.has('white-game-background'), name);
    m.state.selfieMode = true; m.api.syncGameBackgroundMode();
    assert.equal(m.state.selfieMode, false, name + ': cannot be left in camera view with no button to leave it');
    assert.ok(m.classes.has('white-game-background') && !m.classes.has('selfie-game-background'), name);
  }
});

test('games that never used the camera picture do not show the button either', () => {
  for(const [name, st] of NO_CAMERA_PICTURE){
    const m = load(st);
    assert.equal(m.button.hidden, true, name);
    assert.equal(m.classes.size, 0, name);
  }
  assert.equal(load({ level: '5', theme: 'flowers' }, { otherFlow: true }).button.hidden, true, 'the other flow is unchanged');
});

test('hidden really means not on screen', () => {
  assert.match(html, /#btnSelfieBackground\[hidden\]\{ display:none; \}/);
  assert.match(html, /id="btnSelfieBackground"[\s\S]*?data-testid="button-selfie-background" hidden>自拍<\/button>/);
  assert.match(fnSource('syncGameBackgroundMode'), /button\.hidden=!useful;/);
});

test('Hong Kong tour without its pictures falls back to the camera view, so the button comes back', () => {
  assert.equal(load({ level: '3', theme: 'tsuenwan' }, { noCards: true }).button.hidden, false);
});

test('one button only: nothing else changed', () => {
  assert.match(fnSource('usesCameraViewBackground'), /return \['tsuenwan','dimsum','laundry','flowers','chopstick_dimsum',\n    'peg_laundry','cooking'\]\.includes\(state\.theme\);/);
  const added = fnSource('gameSceneCoversCameraView') + fnSource('selfieButtonUseful');
  assert.doesNotMatch(added, /PINCH_|PUBLIC_PEG|AUTO_PLACE|AUTO_HANG|score|landmark|confidence/i);
  for(const keep of ['const PINCH_ENTER', 'const LEVEL6_AUTO_PLACE_MS = 400', 'const LAUNDRY_AUTO_HANG_MS = 400', 'const TEA_SERVE_PICK_K = 1.3',
    'const SHOP5_REAL_STAY_MS = 500, SHOP5_REAL_ARRIVE_MS = 200', 'THEME_MUSIC_VOL = 0.45, THEME_MUSIC_DUCK = 0.35', 'const THEME_MUSIC_GROUP_VOL = { sport:0.8 };']){
    assert.ok(html.includes(keep), keep);
  }
  for(const id of ['btnGameMusic', 'btnGameBack', 'btnGameRest', 'btnGameStop']) assert.ok(html.includes('id="' + id + '"'), id);
  assert.match(html, /numHands:\s*2/);
  assert.match(html, /runningMode:\s*"VIDEO"/);
});
