import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// v150 — therapist request (30 Nov): the Christmas tree for Level 6.
// The patient holds a finger exerciser or therapy tongs in the affected hand.
// The page does not identify the tool and does not measure grip or pinch
// strength; it only reads the same pinch / let-go signal the peg game uses.
//   * pinch on the decoration to pick it up and KEEP pinching;
//   * carry it onto the tree (anywhere on the tree, reachable just above the
//     table) and it hangs by itself after 0.4 s; letting go on the tree hangs it too;
//   * "pinch = hung" cannot happen without carrying: the hand has to travel a
//     little after the pick-up before the 0.4 s counts;
//   * letting go away from the tree is never marked: under 0.5 s it is ignored,
//     longer and the decoration simply stays where it was let go;
//   * a hand that is still pinching picks the next decoration up by resting on it;
//   * after EVERY stage: "relax your hand, rest a moment" and five quiet seconds;
//   * 15 s without hanging and the device hangs it (same as the other levels).
// Level 3/4 and Level 5 trees, the peg game and every detection threshold are unchanged.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const localization = readFileSync(path.join(root, 'localization.js'), 'utf8');
const sw = readFileSync(path.join(root, 'service-worker.js'), 'utf8');
const manifest = readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');

const modStart = html.indexOf('/* ==================== v149 佈置聖誕樹');
const modEnd = html.indexOf('/* ==================== v139 洗衫晾衫故事');
assert.ok(modStart > 0 && modEnd > modStart, 'tree module is present');
const moduleSrc = html.slice(modStart, modEnd);
const geoStart = html.indexOf('function shopGeometry(cw,ch,noPanel){');
const geoEnd = html.indexOf('// v126 貨架陳列', geoStart);
const geometrySrc = html.slice(geoStart, geoEnd);
const relStart = html.indexOf('function xmas5ReleaseHeld(){');
const relEnd = html.indexOf('function triggerFeedback(correct){', relStart);
const releaseSrc = html.slice(relStart, relEnd);

const API = ['XMAS_STAGES', 'XMAS_ACTION_MS', 'XMAS_AUTO_HANG_MS', 'XMAS_REST_SAY_MS', 'XMAS_REST_MS', 'XMAS_DONE_MS', 'XMAS_DONE_SAY_AT_MS',
  'XMAS6_CARRY_FRAC', 'XMAS6_DROP_OUTSIDE_MS', 'XMAS6_SQUEEZE_STILL_MS', 'XMAS6_SQUEEZE_MOVING_MS', 'XMAS6_REST_SAY',
  'XMAS6_REST_SAY_MS', 'XMAS6_REST_MS', 'XMAS6_DONE_SAY_MS', 'XMAS6_DANCE_SAY', 'xmasStory', 'xmasLevelHasTree', 'xmasAvailableForLevel',
  'isXmasTreeTheme', 'isXmas5Game', 'isXmas6Game', 'isXmasAnyGame', 'buildXmasSteps', 'beginXmasStory', 'resetXmasStory', 'updateXmasStory',
  'updateXmasAction', 'xmasCurrentStep', 'xmasTickAutoHang', 'xmas5WantedItem', 'xmas5LiveItem', 'xmas5Layout', 'xmas5HomeSpot',
  'xmas5ItemVisualRadius', 'xmas5OverTree', 'xmas5TryPlace', 'xmas5Tick', 'xmas5BannerText', 'xmas5StepSay', 'xmas5ShownPoint',
  'xmas6CarryTick', 'xmas6DropDwellMs', 'xmas6SqueezeArm', 'xmas6SqueezeClear', 'xmas6BannerText', 'xmas6HangSay', 'xmasPraiseOpts', 'xmasQueueDance'];

const HELD_SHIFT = 40;   // stand-in for the "show the item beside the fingertips" helper of the Level 6 engine
function load(opts){
  const o = opts || {};
  let clock = 1000;
  const store = new Map(), said = [];
  const sandbox = {
    Math, Number, Object, Array, JSON, String,
    Image: function(){ this.complete = false; this.naturalWidth = 0; },
    localStorage: { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { store.set(k, String(v)); } },
    research: { active: !!o.otherFlow },
    isShoulderFlexionLevel: () => false,
    state: { running: true, paused: false, theme: 'xmastree', level: o.level || '67' },
    foods: [], heldItem: null, spawned: 0, voice: [], holdEnds: 0,
    ensureFoodCount: () => { sandbox.spawned++; },
    updatePublicPatientVoiceGuide: spec => { sandbox.voice.push(spec.phase); },
    noteHoldEnd: () => { sandbox.holdEnds++; }, noteReleaseAttemptEnd: () => {},
    level5PostReleaseOpenMs: () => 0, basicPostReleaseOpenStart: 0,
    releaseDwellStart: 0, releaseDwellPlate: null, releaseDwellPauseAt: 0, releaseDwellLastOpenAt: 0,
    timeLeft: 600, score: 0, correctCount: 0,
    nowMs: () => clock,
    dealText: (zh, en) => (o.english ? en : zh),
    stepSay: t => { said.push({ kind: 'step', text: t }); },
    stepRepeatClear: () => {},
    speakCantonese: (t, opt) => { said.push({ kind: 'say', text: t, priority: opt && opt.priority }); },
    getAudioCtx: () => ({
      currentTime: 0, destination: {},
      createOscillator: () => ({ frequency: { setValueAtTime(){} }, connect(){}, start(){}, stop(){} }),
      createGain: () => ({ gain: { setValueAtTime(){}, exponentialRampToValueAtTime(){} }, connect(){} }),
    }),
    shoulderRewardCycle: { active: false, repetitionReady: false, reset(){ this.active = false; this.repetitionReady = false; } },
    shoulderRewardVisualFinished: () => true,
    startShoulderRewardCycle: () => {},
    shoulderFlexionCycleAwarded: false,
    shoulderFlexionState: { progress: 1 },
    clamp01: v => Math.max(0, Math.min(1, v)),
    SHOULDER_REWARD_MIN_MS: 2600,
    updateHUD: () => {}, endGame: () => {}, fxBurst: () => {},
    gameCanvas: { clientWidth: o.cw || 1413, width: o.cw || 1413, height: o.ch || 653 },
    // Level 6 engine pieces the tree only talks to
    LEVEL6_AUTO_PLACE_MS: 400,
    publicLevel6HeldDisplayPoint: (x, y) => ({ x: x - HELD_SHIFT, y }),
    level6Strict: () => false,   // v157: the Level 6 difficulty helper lives outside this module (default = easy)
  };
  vm.createContext(sandbox);
  vm.runInContext(geometrySrc + '\n' + moduleSrc + '\n' + releaseSrc + '\nthis.api={' + API.join(',') + '};', sandbox);
  const api = sandbox.api;
  const m = { api, sandbox, said, tick: ms => { clock += ms; }, now: () => clock };
  m.playScenes = () => {
    for(let i = 0; i < 600; i++){
      const s = api.xmasCurrentStep();
      if(!s || s.kind !== 'scene' || s.end) break;
      m.tick(200); api.updateXmasStory();
    }
  };
  m.put = () => {
    const want = api.xmas5WantedItem(), cw = sandbox.gameCanvas.width, ch = sandbox.gameCanvas.height, home = api.xmas5HomeSpot(cw, ch);
    const item = { id: 'i' + sandbox.foods.length, type: 'xmas_item', xmasKey: want.key, x: home.x, y: home.y, r: 116,
      visualR: api.xmas5ItemVisualRadius(cw, ch, 116), held: false, removed: false };
    sandbox.foods.push(item);
    return item;
  };
  // a place on the tree → where that is on the screen right now
  m.at = (fx, fy) => {
    const L = api.xmas5Layout(), T = L.X.tree;
    return { x: (T.cx + T.w * fx) * L.cam.z + L.cam.ox, y: (T.top + T.h * fy) * L.cam.z + L.cam.oy };
  };
  m.next = () => {
    m.tick(api.XMAS_ACTION_MS + 1); api.updateXmasAction();
    sandbox.foods.forEach(f => { f.removed = true; });
    m.playScenes();
  };
  return m;
}
function level6(opts){
  const m = load(opts);
  m.api.beginXmasStory();
  m.playScenes();
  return m;
}
const short = m => Math.min(m.sandbox.gameCanvas.width, m.sandbox.gameCanvas.height);

test('Level 6 has the tree; it is the table version with its own pinch rules', () => {
  const m6 = load(), m5 = load({ level: '5' }), m3 = load({ level: '3' });
  assert.equal(m6.api.xmasLevelHasTree('67'), true);
  assert.equal(m6.api.isXmas6Game(), true);
  assert.equal(m6.api.isXmas5Game(), true, 'one decoration on the table, as in Level 5');
  assert.equal(m6.api.isXmasTreeTheme(), false, 'the lifting scene is not switched on');
  assert.equal(m6.api.isXmasAnyGame(), true);
  assert.equal(m5.api.isXmas6Game(), false);
  assert.equal(m3.api.isXmas6Game(), false);
  assert.equal(load({ otherFlow: true }).api.isXmas6Game(), false, 'the other flow keeps its fixed list');
  // menu: a seasonal first card in Level 6, removed by the season switch like the other levels
  assert.match(html, /if\(level === '67' && themeId === 'xmastree'\) return xmasAvailableForLevel\(level\);/);
  assert.match(html, /function level6BaseThemeOrder\(\)\{\s*return \['flowers','chopstick_dimsum','peg_laundry','cards','mahjong','cooking'\];\s*\}/);
  assert.match(html, /xmastree:\{\s*id:'xmastree', theme:'xmastree',\s*gameType:'pinch',\s*label:'佈置聖誕樹'/);
  // played with a tool in the hand: same pinch / let-go signal as the peg game
  assert.match(html, /return isLevel6\(\) && \(state\.level6Task === 'peg' \|\| state\.level6Task === 'xmastree'\);/);
});

test('nothing about detection or the other games is made stricter', () => {
  assert.match(html, /numHands: 2,\s*minHandDetectionConfidence: 0\.20,\s*minHandPresenceConfidence: 0\.18,\s*minTrackingConfidence: 0\.18/);
  assert.match(html, /const PREP_OPEN_MS = research\.active \? 220 : \(publicLevel5 \? 35 : 100\);/);
  assert.match(html, /const GRASP_HOLD_MS = research\.active \? 360 : \(publicLevel5 \? 45 : 120\);/);
  assert.match(html, /const DROP_DWELL_MS = research\.active \? 650 : 220;/);
  assert.match(html, /const CONTACT_GRACE_MS = research\.active \? 450 : \(publicLevel5 \? 900 : 700\);/);
  assert.match(html, /const LEVEL6_AUTO_PLACE_MS = 400;/);
  assert.match(html, /const xmas5Loose = isXmas5Game\(\);/);
  assert.match(html, /const xmas5Drop = isXmas5Game\(\) && onPlate\.type === 'xmas_tree';/);
  // chopsticks stay a dwell game
  assert.match(html, /chopsticks:\{[^}]*gameType:'dwell'/s);
  assert.ok(!moduleSrc.includes('heldItem=null'), 'the scene block never lets go of the item by itself');
  // the Level 6 rules only add ways to succeed: an extra automatic hang and an extra way to pick up
  assert.match(html, /const xmas6Auto = xmas6Held && xmas6CarryTick\(heldItem, cursorX, cursorY, nowMs\(\)\);/);
  assert.match(html, /const dropDwellMs = xmas6Held \? xmas6DropDwellMs\(heldItem, xmas6Auto, DROP_DWELL_MS\) : DROP_DWELL_MS;/);
  assert.match(html, /if\(releasing \|\| xmas6Auto\)\{/);
  assert.match(html, /if\(directContact && xmas6SqueezeArm\(nearest, cursorX, cursorY, isStill\(now\), now\)\)\{/);
});

test('the words: just two short lines — pick up X, then hang X', () => {
  const m = level6(), { api } = m;
  const step = api.xmasCurrentStep();
  assert.equal(step.kind, 'rep');
  assert.equal(api.xmas5StepSay({ action: 'lights', k: 0 }), '攞燈飾。');
  assert.equal(api.xmas5StepSay({ action: 'orn', k: 1 }), '攞飾物。');
  assert.equal(api.xmas5StepSay({ action: 'gift', k: 0 }), '攞禮物。');
  assert.equal(api.xmas5StepSay({ action: 'star', k: 0 }), '攞星星。');
  assert.equal(api.xmas5StepSay({ action: 'star', k: 1 }), '攞大星星。');
  const item = m.put();
  assert.equal(api.xmas5BannerText(step, 0, false), '攞燈飾');
  assert.equal(api.xmas6HangSay(), '掛燈飾');
  item.held = true;
  assert.equal(api.xmas5BannerText(step, 0, false), '掛燈飾', 'still over the table');
  const p = m.at(0, 0.6); item.x = p.x; item.y = p.y;
  assert.equal(api.xmas5OverTree(item), true);
  assert.equal(api.xmas5BannerText(step, 0, false), '掛燈飾', 'on the tree but not carried there yet');
  api.xmasStory.l6.carried = true;
  assert.equal(api.xmas5BannerText(step, 0, false), '掛燈飾', 'no third line while it waits on the tree');
  assert.equal(api.xmas5BannerText(step, 0, true), '掛好喇！');
  // every kind of decoration uses the same two words
  const names = { lights: ['燈飾'], orn: ['飾物'], gift: ['禮物'], star: ['星星', '大星星'] };
  for(const [action, list] of Object.entries(names)) list.forEach((zh, k) => {
    assert.equal(api.xmas6BannerText({ action }, k, { held: false }), '攞' + zh);
    assert.equal(api.xmas6BannerText({ action }, k, { held: true }), '掛' + zh);
  });
  assert.ok(!/等一等|捏住|擺上聖誕樹/.test(['lights', 'orn', 'gift', 'star'].map(a => api.xmas6BannerText({ action: a }, 0, { held: true }) + api.xmas5StepSay({ action: a, k: 0 })).join('')));
  // Level 5 uses the same two words
  const five = load({ level: '5' });
  assert.equal(five.api.xmas5StepSay({ action: 'lights', k: 0 }), '攞燈飾。');
  // English
  const en = level6({ english: true }); const enItem = en.put();
  assert.equal(en.api.xmas5BannerText(en.api.xmasCurrentStep(), 0, false), 'Pick up the lights');
  enItem.held = true;
  assert.equal(en.api.xmas5BannerText(en.api.xmasCurrentStep(), 0, false), 'Hang the lights');
  // the rules page shows the same two lines; the spoken line after picking up is「掛…」, said once per pick-up
  assert.ok(!/捏住[啦喇]|攞住[啦喇]/.test(html));
  assert.match(html, /if\(task === 'xmastree'\) return strict \? \['捏住，攞燈飾', '鬆開，掛燈飾'\] : \['攞燈飾', '掛燈飾'\];/);
  assert.match(html, /if\(phase === 'raise'\) return isXmas5Game\(\) \? xmas6HangSay\(\) : '舉高隻手';/);
  assert.match(html, /if\(isXmas6Game\(\)\) return s\.stillGrasped \? publicPatientVoiceSay\('raise',itemId,!!s\.silent\) : '';/);
  assert.ok(!html.includes('XMAS6_SAY_WAIT_AFTER_MS'));
  // the calibration page names the tools the therapist may choose, and asks for the same two movements
  assert.match(html, /if\(state\.level6Task === 'xmastree'\) return \{ noun:'', open:'鬆開', close:'捏住', holding:'復康夾或者手指練習器' \};/);
  for(const zh of ['攞燈飾', '掛燈飾', '攞飾物', '掛飾物', '掛禮物', '掛星星', '掛大星星', '攞燈飾。', '攞飾物。', '攞禮物。', '攞星星。', '攞大星星。',
    '放鬆隻手，休息一陣', '放鬆隻手，休息一陣。', '休息一陣，放鬆隻手', '休息一陣，放鬆隻手。',
    '聖誕樹佈置好喇，聖誕快樂！放鬆隻手，休息一陣。', '揸住復康夾或者手指練習器入鏡。慢慢鬆開、捏住幾次。']){
    assert.ok(localization.includes("'" + zh + "':"), 'English for ' + zh);
  }
  for(const gone of ['捏住，攞起燈飾。', '捏住，攞起飾物', '捏住，攞起大星星。']) assert.ok(!localization.includes("'" + gone + "':"), gone);
});

test('pinching alone never hangs it: the hand has to carry it, then 0.4 s on the tree', () => {
  const m = level6(), { api } = m;
  const item = m.put(); item.held = true;
  // pinched at the table and held there
  for(let t = 0; t < 3000; t += 33){ m.tick(33); assert.equal(api.xmas6CarryTick(item, item.x, item.y, m.now()), false); }
  assert.equal(api.xmasStory.l6.carried, false);
  // carried up onto the tree
  const p = m.at(0, 0.6);
  assert.ok(Math.hypot(p.x - item.x, p.y - item.y) > short(m) * api.XMAS6_CARRY_FRAC, 'the tree is further than the little travel that is asked for');
  item.x = p.x; item.y = p.y;
  m.tick(33); assert.equal(api.xmas6CarryTick(item, p.x, p.y, m.now()), false, 'just arrived');
  assert.equal(api.xmasStory.l6.carried, true);
  m.tick(300); assert.equal(api.xmas6CarryTick(item, p.x, p.y, m.now()), false, '0.33 s: not yet');
  m.tick(100); assert.equal(api.xmas6CarryTick(item, p.x, p.y, m.now()), true, 'over 0.4 s: hang it');
  // moving about on the tree is fine; leaving the tree starts the 0.4 s again
  const q = m.at(0.02, 0.5);
  item.x = q.x; item.y = q.y;
  assert.equal(api.xmas6CarryTick(item, q.x, q.y, m.now()), true);
  const off = { x: 20, y: 40 };
  item.x = off.x; item.y = off.y;
  assert.equal(api.xmas5OverTree(item), false);
  m.tick(33); assert.equal(api.xmas6CarryTick(item, off.x, off.y, m.now()), false);
  item.x = p.x; item.y = p.y;
  m.tick(33); assert.equal(api.xmas6CarryTick(item, p.x, p.y, m.now()), false);
  m.tick(410); assert.equal(api.xmas6CarryTick(item, p.x, p.y, m.now()), true);
});

test('the little travel is remembered per decoration, and starts again for the next one', () => {
  const m = level6(), { api } = m;
  const item = m.put(); item.held = true;
  const p = m.at(0, 0.6);
  api.xmas6CarryTick(item, item.x, item.y, m.now());
  item.x = p.x; item.y = p.y; m.tick(33); api.xmas6CarryTick(item, p.x, p.y, m.now());
  assert.equal(api.xmasStory.l6.carried, true);
  assert.equal(api.xmasStory.l6.key, item.xmasKey);
  // let go half-way and pinch again: no need to start over
  item.held = false; m.tick(800); item.held = true;
  m.tick(33); api.xmas6CarryTick(item, p.x, p.y, m.now());
  assert.equal(api.xmasStory.l6.carried, true);
  // a decoration that is pinched while already lying against the tree still needs the little travel
  const other = Object.assign({}, item, { xmasKey: item.xmasKey + ':next' });
  m.tick(33); assert.equal(api.xmas6CarryTick(other, p.x, p.y, m.now()), false);
  assert.equal(api.xmasStory.l6.carried, false);
  m.tick(2000); assert.equal(api.xmas6CarryTick(other, p.x, p.y, m.now()), false, 'no travel, no automatic hang');
  // a new game starts clean
  api.resetXmasStory();
  assert.equal(api.xmasStory.l6.key, '');
  assert.equal(api.xmasStory.l6.carried, false);
});

test('letting go: on the tree it hangs as usual; away from the tree it needs half a second', () => {
  const m = level6(), { api } = m;
  const item = m.put(); item.held = true;
  const NORMAL = 220;
  assert.equal(api.xmas6DropDwellMs(item, false, NORMAL), api.XMAS6_DROP_OUTSIDE_MS, 'over the table');
  assert.equal(api.XMAS6_DROP_OUTSIDE_MS, 500);
  const p = m.at(0, 0.6); item.x = p.x; item.y = p.y;
  assert.equal(api.xmas6DropDwellMs(item, false, NORMAL), NORMAL, 'on the tree: exactly the ordinary let-go');
  assert.equal(api.xmas6DropDwellMs(item, true, NORMAL), 0, 'the automatic hang does not wait again');
  // letting go on the tree hangs it from where it is shown (beside the fingertips)
  assert.equal(api.xmas5TryPlace(item), true);
  assert.equal(api.xmasStory.anim.phase, 'fly');
  assert.equal(Math.round(api.xmasStory.anim.from.x), Math.round(p.x - HELD_SHIFT));
});

test('a decoration let go in mid-air stays there; in Level 5 it still floats back', () => {
  const m = level6(), { api, sandbox } = m;
  const cw = sandbox.gameCanvas.width, ch = sandbox.gameCanvas.height;
  const item = m.put();
  item.x = 150; item.y = 300; item.xmasParked = true;
  for(let t = 0; t < 3000; t += 100){ m.tick(100); api.xmas5Tick(cw, ch); }
  assert.equal(Math.round(item.x), 150);
  assert.equal(Math.round(item.y), 300);
  // never left half off the screen
  item.x = -40; item.y = 10; api.xmas5Tick(cw, ch);
  assert.ok(item.x >= item.visualR && item.y >= item.visualR);
  item.x = cw + 40; item.y = ch + 40; api.xmas5Tick(cw, ch);
  assert.ok(item.x <= cw - item.visualR && item.y <= ch - item.visualR);
  assert.match(html, /f\.x = shown\.x; f\.y = shown\.y; f\.xmasParked = true;/);
  // Level 5: unchanged
  const five = load({ level: '5', cw, ch });
  five.api.beginXmasStory(); five.playScenes();
  const it5 = five.put(); const home = { x: it5.x, y: it5.y };
  it5.x = 150; it5.y = 300;
  for(let t = 0; t < 4000; t += 100){ five.tick(100); five.api.xmas5Tick(cw, ch); }
  assert.ok(Math.hypot(it5.x - home.x, it5.y - home.y) < 2, 'floats back to the table');
});

test('a hand that keeps pinching picks the next one up by resting on it — but not while still at the tree', () => {
  const m = level6(), { api } = m;
  const item = m.put();
  const t0 = m.now();
  assert.equal(api.xmas6SqueezeArm(item, item.x, item.y, true, t0), false);
  assert.equal(api.xmas6SqueezeArm(item, item.x, item.y, true, t0 + 290), false);
  assert.equal(api.xmas6SqueezeArm(item, item.x, item.y, true, t0 + api.XMAS6_SQUEEZE_STILL_MS), true, 'resting: 0.3 s');
  assert.equal(api.xmas6SqueezeArm(item, item.x, item.y, false, t0 + 600), false, 'still moving: longer');
  assert.equal(api.xmas6SqueezeArm(item, item.x, item.y, false, t0 + api.XMAS6_SQUEEZE_MOVING_MS), true);
  // leaving it clears the count
  api.xmas6SqueezeClear();
  assert.equal(api.xmas6SqueezeArm(item, item.x, item.y, true, t0 + 2000), false);
  // a different decoration starts again
  const other = Object.assign({}, item, { id: 'other' });
  assert.equal(api.xmas6SqueezeArm(other, item.x, item.y, true, t0 + 2400), false);
  // the hand is on the tree (it has just hung one): nothing is picked up there
  const p = m.at(0, 0.6);
  assert.equal(api.xmas6SqueezeArm(item, p.x, p.y, true, t0 + 9000), false);
  assert.equal(api.xmas6SqueezeArm(item, p.x, p.y, true, t0 + 12000), false);
});

test('after every stage: relax the hand, then five quiet seconds', () => {
  const m = load(), { api } = m;
  const steps = Array.from(api.buildXmasSteps(1));
  const rests = steps.filter(s => s.kind === 'scene' && s.cut === 'rest');
  assert.deepEqual(rests.map(s => s.stage), [0, 1, 2]);
  for(const r of rests){
    assert.equal(r.say, '放鬆隻手，休息一陣。');
    assert.equal(r.text, '放鬆隻手，休息一陣');
    assert.equal(r.ms, api.XMAS6_REST_SAY_MS + api.XMAS6_REST_MS);
  }
  assert.equal(api.XMAS6_REST_MS, 5000);
  // each rest comes after that stage's praise and before the character leaves
  for(const r of rests){
    const i = steps.indexOf(r);
    assert.equal(steps[i - 1].cut, 'praise');
    assert.equal(steps[i + 1].cut, 'bye');
  }
  // after the star: the finish line, then the same rest
  const done = steps[steps.length - 1];
  assert.equal(done.cut, 'done');
  assert.equal(done.say, '聖誕樹佈置好喇，聖誕快樂！放鬆隻手，休息一陣。');
  assert.equal(done.ms, api.XMAS_DONE_SAY_AT_MS + api.XMAS6_DONE_SAY_MS + api.XMAS6_REST_SAY_MS + api.XMAS6_REST_MS);
  assert.equal(done.restText, '放鬆隻手，休息一陣');
  assert.ok(done.restAtMs > done.sayAtMs && done.restAtMs < done.ms - api.XMAS6_REST_MS + 1);
  // ten pick-ups, same as the other levels
  assert.equal(steps.filter(s => s.kind === 'rep').length, 10);
  // Level 5 is exactly as before: one rest, the short finish
  const five = load({ level: '5' });
  const s5 = Array.from(five.api.buildXmasSteps(1));
  const r5 = s5.filter(s => s.kind === 'scene' && s.cut === 'rest');
  assert.equal(r5.length, five.api.XMAS_STAGES.filter((st, i) => st.restAfter && i < five.api.XMAS_STAGES.length - 1).length);
  for(const r of r5){ assert.equal(r.say, '放低隻手抖一抖。'); assert.equal(r.ms, five.api.XMAS_REST_SAY_MS + five.api.XMAS_REST_MS); }
  const d5 = s5[s5.length - 1];
  assert.equal(d5.say, '聖誕樹佈置好喇，聖誕快樂！');
  assert.equal(d5.ms, five.api.XMAS_DONE_MS);
  assert.equal(d5.restAtMs, undefined);
});

test('a whole Level 6 tree: ten decorations, the rest is read after each stage', () => {
  const m = level6(), { api, sandbox } = m;
  const order = [];
  for(let i = 0; i < 10; i++){
    const want = api.xmas5WantedItem();
    assert.ok(want, 'decoration ' + (i + 1) + ' is asked for');
    order.push(want.action + want.k);
    const item = m.put(); item.held = true;
    const p = m.at(0, want.action === 'gift' ? 0.95 : want.action === 'star' && want.k >= 1 ? 0.05 : 0.5);
    api.xmas6CarryTick(item, item.x, item.y, m.now());
    item.x = p.x; item.y = p.y;
    m.tick(33); assert.equal(api.xmas6CarryTick(item, p.x, p.y, m.now()), false);
    m.tick(420); assert.equal(api.xmas6CarryTick(item, p.x, p.y, m.now()), true, order[i]);
    assert.equal(api.xmas5TryPlace(item), true, order[i]);
    item.held = false;
    if(i < 9){ m.next(); api.updateXmasStory(); }   // the game reads the next line on its ordinary tick
  }
  assert.deepEqual(order, ['lights0', 'lights1', 'lights2', 'orn0', 'orn1', 'orn2', 'gift0', 'gift1', 'star0', 'star1']);
  const rests = m.said.filter(s => s.kind === 'say' && s.text === '放鬆隻手，休息一陣。');
  assert.equal(rests.length, 3, 'read once after each of the first three stages');
  assert.ok(!m.said.some(s => /放低隻手/.test(s.text)), 'the lifting levels\' rest line is not used here');
  const steps = m.said.filter(s => s.kind === 'step').map(s => s.text);
  assert.deepEqual(steps, ['攞燈飾。', '攞飾物。', '攞禮物。', '攞星星。', '攞大星星。']);
  assert.equal(sandbox.score, 0, 'the tree itself adds no points; the engine counts each one once');
});

test('15 seconds without hanging it and the device hangs it, also from a pinching hand', () => {
  const m = level6(), { api, sandbox } = m;
  const cw = sandbox.gameCanvas.width, ch = sandbox.gameCanvas.height;
  const item = m.put();
  item.held = true; sandbox.heldItem = item; item.x = 200; item.y = 300;
  api.xmas5Tick(cw, ch);
  for(let t = 0; t < api.XMAS_AUTO_HANG_MS + 300 && api.xmasStory.anim.phase === 'idle'; t += 100){ m.tick(100); api.xmasTickAutoHang(); api.xmas5Tick(cw, ch); }
  assert.equal(api.xmasStory.anim.phase, 'fly');
  assert.equal(api.xmasStory.anim.auto, true);
  assert.equal(api.xmasStory.autoReps, 1);
  assert.equal(sandbox.heldItem, null, 'the hand is emptied the ordinary way');
  assert.equal(Math.round(api.xmasStory.anim.from.x), 200 - HELD_SHIFT, 'it flies from where it was shown');
  assert.equal(sandbox.score, 10);
});

test('the dance break asks to relax the hand instead of putting the hand down', () => {
  assert.match(moduleSrc, /text:isXmas6Game\(\)\?'休息一陣，放鬆隻手':'休息一陣，放低隻手'/);
  // v170: Level 3 / 4 say how long the rest is; Level 5 keeps its own line
  assert.match(moduleSrc, /say:isXmas6Game\(\)\?XMAS6_DANCE_SAY:\(isShoulderFlexionLevel\(\)\?shoulderRestSay\(\):XMAS_DANCE_SAY\)/);
  const { api } = load();
  assert.equal(api.XMAS6_DANCE_SAY, '休息一陣，放鬆隻手。');
});

test('release markers (current build)', () => {
  assert.match(sw, /^const CACHE_VERSION = "fthue-rehab-v170-20261213-shoulder-rest";/);
  assert.match(html, /const LEVEL_APP_BUILD = "v170-20261213-shoulder-rest";/);
  assert.match(manifest, /"start_url": "\.\/index\.html\?build=v170-20261213-shoulder-rest"/);
  assert.match(html, /perf v170 {2}/);
});
