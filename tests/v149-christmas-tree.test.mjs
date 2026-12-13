import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';

// v149 — therapist request (27 Nov): a seasonal Level 3/4 scene, "decorate the
// Christmas tree". One tree is ten lifts in four stages:
//   lights ×3 → ornaments ×3 → presents ×2 → the big star ×2.
// While a decoration is being hung the view moves in on the tree, so the lit
// spot is large; it moves out only for the finished tree and the group picture
// again to show the whole tree, and that stage's character hops in from one
// side, cheers beside the tree (a short rest) and hops out the other side.
// After most lifts one of four Christmas
// characters pops up in the bottom-right corner for about 1.5 s with a short
// spoken cheer, without pausing the game. After stage two there is a short
// "put your hand down" rest. A decoration that is still waiting after 15 s is
// hung by the device (counted separately and stated on the result page).
// It is a visual / audio layer only: the shoulder controller, the target
// decision and every detection threshold are untouched.
//
// Level 5 (29 Nov): the same tree and the same ten steps, played with the
// ordinary grasp-and-release engine. One decoration waits on a table strip at
// the bottom; the patient closes the hand on it, carries it to the tree and
// opens the hand. Anywhere on the tree counts. A decoration that would cover
// an earlier one is moved beside it, still on the tree. Letting go away from
// the tree is never marked: the decoration just floats back to the table.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const localization = readFileSync(path.join(root, 'localization.js'), 'utf8');

const modStart = html.indexOf('/* ==================== v149 佈置聖誕樹');
const modEnd = html.indexOf('/* ==================== v139 洗衫晾衫故事');
assert.ok(modStart > 0 && modEnd > modStart, 'v149 module is present');
const moduleSrc = html.slice(modStart, modEnd);
const geoStart = html.indexOf('function shopGeometry(cw,ch,noPanel){');
const geoEnd = html.indexOf('// v126 貨架陳列', geoStart);
assert.ok(geoStart > 0 && geoEnd > geoStart, 'shared layout helper is present');
const geometrySrc = html.slice(geoStart, geoEnd);
// The one Level 5 helper that touches the held item lives beside the grasp engine, not in the scene block.
const relStart = html.indexOf('function xmas5ReleaseHeld(){');
const relEnd = html.indexOf('function triggerFeedback(correct){', relStart);
assert.ok(relStart > modEnd && relEnd > relStart, 'release helper sits outside the scene block');
const releaseSrc = html.slice(relStart, relEnd);
// v170: on Level 3 / 4 the dance break follows the shared "rest after every 10 lifts" rule, which lives beside the shoulder game.
const restStart = html.indexOf('const SHOULDER_REST_EVERY_REPS = 10;');
const restEnd = html.indexOf('// 獎勵動畫開始嗰刻', restStart);
const restDueStart = html.indexOf('function shoulderRestDue(){');
const restDueEnd = html.indexOf('// 故事遊戲嘅過場', restDueStart);
assert.ok(restStart > 0 && restEnd > restStart && restDueStart > restEnd && restDueEnd > restDueStart, 'the shared rest rule is present');
const restSrc = html.slice(restStart, restEnd) + '\n' + html.slice(restDueStart, restDueEnd);

const API = ['XMAS_STAGES','XMAS_TREE_REPS','XMAS_CHARS','XMAS_PEEK_LINES','XMAS_PEEK_AUTO_LINE','XMAS_BELL_SCALE','XMAS_AUTO_HANG_MS',
  'XMAS_AUTO_TICK_MAX_MS','XMAS_ZOOM_MS','XMAS_ZOOM_WIDTH_MAX','XMAS_PEEK_MS','XMAS_PEEK_DELAY_MS','XMAS_REST_SAY_MS','XMAS_REST_MS',
  'XMAS_NEW_TREE_MIN_LEFT_S','XMAS_FINALE_MS','XMAS_GLOW_PERIOD_MS','XMAS_SNOW_MAX','XMAS_ACTION_MS','XMAS_SEASON_STORAGE_KEY',
  'XMAS_ORN_POOL','XMAS_GIFT_POOL','XMAS_CAROL_NOTES','XMAS_STAR_PATH','xmasStory','xmasSeasonOn','setXmasSeason','xmasLevelHasTree',
  'xmasAvailableForLevel','xmasSeasonThemes','isXmasTreeTheme','buildXmasSteps','buildXmasSmallSteps','beginXmasStory','resetXmasStory',
  'updateXmasStory','xmasWaitingForLift','xmasTickAutoHang','startXmasAction','finishXmasAction','updateXmasAction','xmasCurrentStep',
  'xmasFinaleActive','xmasFinaleOverdue','xmasTimeUp','xmasSummaryText','xmasBellFreq','xmasCarolSeconds','xmasGeometry','xmasTopStarRect',
  'xmasStepTarget','xmasView','xmasCameraTarget','xmasPeekPlan','xmasPeekAvoid','xmasTreeEdge','xmasPeekAfter','XMAS_HOLD_SCALE',
  'xmasWalkPose','xmasWalkSide','XMAS_WALK_IN_MS','XMAS_WALK_TALK_MS','XMAS_WALK_OUT_MS','XMAS_WALK_HOP_MS','XMAS_PRAISE_MS','XMAS_CHAR_ASPECT','XMAS_GIFT_SPOTS',
  'XMAS_BG_SRC','XMAS_BG_SKY','XMAS_BG_FLOOR','XMAS_BG_FLOOR_AT','XMAS_STAGE_CHAR_H','XMAS_STAGE_OVERLAP','XMAS_STAGE_TREE_CUT','XMAS_STAGE_SWAY','XMAS_STAGE_COVER_MAX','XMAS_HUD_BUTTONS_W','XMAS_HUD_BUTTONS_H','XMAS_GROUP_CHAR_H','XMAS_GROUP_OVER_TREE','XMAS_CHAR_ASPECT','XMAS_DANCE_EVERY_MS','XMAS_DANCE_MS','XMAS_DANCE_MIN_LEFT_S',
  'XMAS_DANCE_MUSIC_AT_MS','XMAS_DANCE_SAY','XMAS_DANCE_BARS','XMAS_DANCE_BAR_ORDER','XMAS_DANCE_BEAT_S','XMAS_DANCE_FREQ','xmasDanceDue','xmasQueueDance',
  'xmasDanceMusicTick','xmasDanceSongSeconds','XMAS_BG_WASH','XMAS_BG_WASH_ZOOM','xmasBgWash','xmasBgFocusX','xmasBgRect','drawXmasBackground','XMAS_HAND_EMOJI','XMAS_HAND_OPEN_SCALE','xmasHandSize','xmasHandDrop','drawXmasHand'];

const API5 = ['isXmas5Game','isXmasAnyGame','XMAS5_LANE_WIDE','XMAS5_LANE_TALL','XMAS5_ZONE_PAD','XMAS5_LANE_AWAY_MS','XMAS_ORN_H','XMAS_ORN_SPOTS',
  'xmas5SceneH','xmas5HomeSpot','xmas5ItemVisualRadius','xmas5WantedItem','xmas5LiveItem','xmas5Layout','xmas5ToTree','xmas5InZone','xmas5OrnInside',
  'xmas5SnapOrn','xmas5TryPlace','xmas5OverTree','xmas5AutoHang','xmas5Tick','xmas5BannerText','xmas5StepSay','xmas5LaneK','xmasAutoHang'];

function loadModule(opts){
  const o = opts || {};
  let clock = 1000;
  const store = new Map();
  const said = [], tones = [];
  const sandbox = {
    Math, Number, Object, Array, JSON, String,
    Image: function(){ this.complete = false; this.naturalWidth = 0; },
    localStorage: { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { store.set(k, String(v)); } },
    research: { active: !!o.otherFlow },
    isShoulderFlexionLevel: () => o.shoulderLevel !== false && (o.level || '3') <= '4',
    state: { running: true, paused: false, theme: 'xmastree', level: o.level || '3' },
    // Level 5 engine pieces the tree only talks to
    foods: [], heldItem: null, spawned: 0, voice: [], holdEnds: 0,
    ensureFoodCount: () => { sandbox.spawned++; },
    updatePublicPatientVoiceGuide: spec => { sandbox.voice.push(spec.phase); },
    noteHoldEnd: () => { sandbox.holdEnds++; }, noteReleaseAttemptEnd: () => {},
    level5PostReleaseOpenMs: () => 0, basicPostReleaseOpenStart: 0,
    releaseDwellStart: 0, releaseDwellPlate: null, releaseDwellPauseAt: 0, releaseDwellLastOpenAt: 0,
    timeLeft: o.timeLeft == null ? 600 : o.timeLeft,
    score: 0, correctCount: 0,
    nowMs: () => clock,
    dealText: (zh, en) => (o.english ? en : zh),
    stepSay: t => { said.push({ kind: 'step', text: t }); },
    stepRepeatClear: () => {},
    speakCantonese: (t, opt) => { said.push({ kind: 'say', text: t, priority: opt && opt.priority }); },
    getAudioCtx: () => ({
      currentTime: 0, destination: {},
      createOscillator: () => ({ frequency: { setValueAtTime: f => { tones.push(f); } }, connect(){}, start(){}, stop(){} }),
      createGain: () => ({ gain: { setValueAtTime(){}, exponentialRampToValueAtTime(){} }, connect(){} }),
    }),
    shoulderRewardCycle: { active: false, repetitionReady: false, reset(){ this.active = false; this.repetitionReady = false; } },
    shoulderRewardVisualFinished: () => true,
    startShoulderRewardCycle: () => { sandbox.shoulderRewardCycle.active = true; },
    shoulderFlexionCycleAwarded: false,
    shoulderFlexionState: { progress: 1 },
    clamp01: v => Math.max(0, Math.min(1, v)),
    SHOULDER_REWARD_MIN_MS: 2600,
    updateHUD: () => {},
    ended: 0,
    endGame: () => { sandbox.ended++; },
    fxBurst: () => {},
    gameCanvas: { clientWidth: 0, width: o.cw || 1600, height: o.ch || 900 },
    level6Strict: () => false,   // v157: the Level 6 difficulty helper lives outside this module (default = easy)
  };
  vm.createContext(sandbox);
  vm.runInContext(geometrySrc + '\n' + moduleSrc + '\n' + releaseSrc + '\n' + restSrc
    + '\nthis.api={' + API.concat(API5).concat(['shoulderRest', 'shoulderRestDue', 'shoulderRestMs', 'shoulderRestSay', 'SHOULDER_REST_EVERY_REPS', 'xmasQueueDanceAfterTree']).join(',') + '};', sandbox);
  const api = sandbox.api;
  const tick = ms => { clock += ms; };
  // let the game run for a while, frame by frame (a single long gap would count as "not playing")
  const run = ms => { for(let t = 0; t < ms; t += 100){ clock += 100; api.updateXmasStory(); } };
  // one completed lift: reach the target, let the hanging animation finish
  const lift = () => {
    // v170: the shoulder game counts the lift (Level 3 / 4 only, never during the dance) before the scene hears about it
    const cur = api.xmasCurrentStep();
    if(sandbox.isShoulderFlexionLevel() && !(cur && cur.cut === 'dance')) api.shoulderRest.lifts++;
    api.startXmasAction();
    tick(api.XMAS_ACTION_MS + 1);
    api.updateXmasAction();
  };
  // let the automatic (resting) steps play until a lift is needed again
  const playScenes = () => {
    for(let i = 0; i < 400; i++){
      const s = api.xmasCurrentStep();
      if(!s || s.kind !== 'scene' || s.end) break;
      tick(200); api.updateXmasStory();
    }
  };
  return { api, sandbox, said, tones, store, tick, run, lift, playScenes, now: () => clock };
}
const SIZES = [
  { name: 'iPad landscape', cw: 1180, ch: 820 }, { name: 'iPad portrait', cw: 820, ch: 1180 },
  { name: 'ward laptop', cw: 1413, ch: 653 }, { name: 'small screen', cw: 1024, ch: 768 },
  { name: 'TV 16:9', cw: 1600, ch: 900 },
];

test('one tree is ten lifts in four stages, each with its own Christmas character', () => {
  const { api } = loadModule();
  assert.deepEqual(Array.from(api.XMAS_STAGES, s => s.key), ['lights', 'orn', 'gift', 'star']);
  assert.deepEqual(Array.from(api.XMAS_STAGES, s => s.n), [3, 3, 2, 2]);
  assert.equal(api.XMAS_TREE_REPS, 10);
  assert.deepEqual(Array.from(api.XMAS_STAGES, s => s.who), ['santa', 'snowman', 'reindeer', 'elf']);
  assert.deepEqual(Array.from(api.XMAS_CHARS), ['santa', 'snowman', 'reindeer', 'elf']);
  for(const s of api.XMAS_STAGES){
    assert.match(s.say, /^舉高隻手，/, 'the spoken instruction starts with the lift');
    assert.ok(s.say.length <= 12, s.say + ' stays short');
    assert.ok(s.textEn && s.introEn && s.praiseEn, s.key + ' has English lines');
  }
});

test('the script: stage line → lifts → the character speaks; one rest after stage two', () => {
  const { api } = loadModule();
  const steps = Array.from(api.buildXmasSteps(1));
  assert.equal(steps.filter(s => s.kind === 'rep').length, 10);
  const order = steps.map(s => (s.kind === 'rep' ? s.action : s.cut)).join(' ');
  assert.equal(order, 'intro lights lights lights praise bye intro orn orn orn praise rest bye intro gift gift praise bye intro star star done');
  const rests = steps.filter(s => s.cut === 'rest');
  assert.equal(rests.length, 1);
  assert.equal(rests[0].say, '放低隻手抖一抖。');
  assert.equal(rests[0].en, 'Put your hand down and rest');
  assert.equal(rests[0].ms, api.XMAS_REST_SAY_MS + api.XMAS_REST_MS);
  assert.equal(api.XMAS_REST_MS, 4000, 'four quiet seconds after the line');
  const done = steps[steps.length - 1];
  assert.equal(done.end, true);
  assert.equal(done.say, '聖誕樹佈置好喇，聖誕快樂！');
  // a later tree starts with a short "one more" scene
  assert.equal(api.buildXmasSteps(2)[0].say, '做得好，再佈置多一棵。');
});

test('ten lifts finish the tree and every stage leaves its decorations on it', () => {
  const m = loadModule();
  const { api } = m;
  api.beginXmasStory();
  let lifts = 0;
  for(let guard = 0; guard < 40 && !api.xmasStory.completed; guard++){
    m.playScenes();
    m.lift(); lifts++;
  }
  assert.equal(lifts, 10);
  assert.equal(api.xmasStory.rounds, 1);
  assert.equal(api.xmasStory.totalReps, 10);
  assert.equal(api.xmasStory.lights, 3);
  assert.equal(api.xmasStory.orns.length, 3);
  assert.equal(api.xmasStory.gifts.length, 2);
  assert.equal(api.xmasStory.starStep, 2);
  assert.equal(api.xmasStory.topLit, true);
  assert.equal(api.xmasCurrentStep().cut, 'done');
  // the stage lines and the rest line were spoken in order, the lift line once per stage
  const text = m.said.map(s => s.text);
  const at = t => text.indexOf(t);
  assert.ok(at('先幫聖誕樹圍上燈飾！') >= 0 && at('先幫聖誕樹圍上燈飾！') < at('舉高隻手，圍一圈燈飾'));
  assert.ok(at('好有聖誕氣氛呀！') < at('放低隻手抖一抖。') && at('放低隻手抖一抖。') < at('樹底放埋聖誕禮物！'));
  assert.equal(text.filter(t => t === '舉高隻手，掛一件飾物').length, 1);
  assert.equal(m.sandbox.ended, 0, 'finishing a tree never ends the session');
});

test('the bell goes up one note with every lift of a tree', () => {
  const m = loadModule();
  const { api } = m;
  assert.equal(api.XMAS_BELL_SCALE.length, 10);
  for(let i = 1; i < 10; i++) assert.ok(api.XMAS_BELL_SCALE[i] > api.XMAS_BELL_SCALE[i - 1], 'note ' + i + ' is higher');
  api.beginXmasStory();
  const heard = [];
  for(let i = 0; i < 10; i++){
    m.playScenes();
    const before = m.tones.length;
    m.lift();
    // the main bell tone is one octave above the scale note
    heard.push(m.tones[before] / 2);
  }
  assert.deepEqual(heard, Array.from(api.XMAS_BELL_SCALE));
  assert.equal(api.xmasBellFreq(10), api.XMAS_BELL_SCALE[0], 'a new tree starts from the first note again');
  assert.ok(api.xmasCarolSeconds() > 2 && api.xmasCarolSeconds() < 5, 'the carol phrase is a few seconds');
});

test('a corner character cheers after a lift, never on the last lift of a stage', () => {
  const m = loadModule();
  const { api } = m;
  assert.deepEqual(Array.from(api.XMAS_PEEK_LINES, l => l.zh), ['好靚呀！', '好嘢！', '繼續加油！', '啱晒位！']);
  assert.equal(api.XMAS_PEEK_MS, 1500);
  api.beginXmasStory();
  const peeks = [];
  for(let i = 0; i < 10; i++){
    m.playScenes();
    api.startXmasAction();
    const pk = api.xmasStory.peek;
    peeks.push(pk ? pk.who + ':' + pk.zh : null);
    assert.equal(api.xmasStory.anim.phase, 'fly', 'the game keeps going while the character pops up');
    if(pk){
      // it speaks once when it appears and is gone 1.5 s later
      m.tick(api.XMAS_PEEK_DELAY_MS + 10); api.updateXmasStory();
      assert.equal(m.said[m.said.length - 1].text, pk.zh);
      assert.equal(m.said[m.said.length - 1].priority, 'praise');
      m.tick(api.XMAS_PEEK_MS); api.updateXmasAction(); api.updateXmasStory();
      assert.equal(api.xmasStory.peek, null);
    }else{
      m.tick(api.XMAS_ACTION_MS + 1); api.updateXmasAction();
    }
  }
  // lights 1,2 · ornaments 1,2 · present 1 · star 1 get a cheer; the last lift of each stage gets the full-body character instead
  assert.deepEqual(peeks.map(p => !!p), [true, true, false, true, true, false, true, false, true, false]);
  const shown = peeks.filter(Boolean);
  assert.equal(new Set(shown.map(p => p.split(':')[0])).size, 4, 'all four characters take turns');
  assert.equal(new Set(shown.map(p => p.split(':')[1])).size, 4, 'all four cheers are used');
});

test('15 seconds of waiting hangs the decoration automatically, counted separately', () => {
  const m = loadModule();
  const { api, sandbox } = m;
  api.beginXmasStory();
  // the clock does not run while the stage line is playing
  m.tick(200); api.updateXmasStory();
  assert.equal(api.xmasWaitingForLift(), false);
  assert.equal(api.xmasStory.waitMs, 0);
  m.playScenes();
  assert.equal(api.xmasWaitingForLift(), true);
  const wait = ms => { for(let t = 0; t < ms; t += 200){ m.tick(200); api.updateXmasStory(); } };
  wait(14600);
  assert.equal(api.xmasStory.autoReps, 0);
  assert.equal(api.xmasStory.anim.phase, 'idle');
  // paused: nothing is counted, however long it lasts
  sandbox.state.paused = true; wait(20000); sandbox.state.paused = false;
  assert.equal(api.xmasStory.autoReps, 0);
  // a long gap (tab in the background) counts as one short tick only
  const before = api.xmasStory.waitMs;
  m.tick(60000); api.updateXmasStory();
  assert.ok(api.xmasStory.waitMs - before <= api.XMAS_AUTO_TICK_MAX_MS);
  wait(600);
  assert.equal(api.xmasStory.autoReps, 1);
  assert.equal(api.xmasStory.anim.phase, 'fly');
  assert.equal(api.xmasStory.anim.auto, true);
  assert.equal(sandbox.score, 10, 'the score counts as usual');
  assert.equal(sandbox.correctCount, 1);
  assert.equal(api.xmasStory.peek.zh, '繼續加油！', 'an automatic one gets a neutral cheer');
  // while the animation plays the clock is stopped; a real lift resets it
  assert.equal(api.xmasWaitingForLift(), false);
  m.tick(api.XMAS_ACTION_MS + 1); api.updateXmasAction();
  sandbox.shoulderRewardCycle.reset();
  wait(5000); m.lift();
  assert.equal(api.xmasStory.waitMs, 0);
  assert.equal(api.xmasStory.autoReps, 1);
  assert.equal(api.xmasStory.totalReps, 2);
  assert.match(api.xmasSummaryText(), /自動掛好：1 次。/);
  assert.equal(api.XMAS_AUTO_HANG_MS, 15000);
});

test('after a tree: plenty of time → a snowy second tree; little time → stars on the small tree', () => {
  const finishTree = m => {
    m.api.beginXmasStory();
    for(let i = 0; i < 10; i++){ m.playScenes(); m.lift(); }
    m.tick(m.api.xmasCurrentStep().ms + 1); m.api.updateXmasStory();
  };
  const a = loadModule({ timeLeft: 300 });
  finishTree(a);
  assert.equal(a.api.xmasStory.snowTree, true);
  assert.equal(a.api.xmasStory.rounds, 1);
  assert.equal(a.api.xmasStory.totalReps, 10, 'the total carries over');
  assert.equal(a.api.xmasCurrentStep().cut, 'again');
  assert.equal(a.api.xmasStory.lights, 0, 'the new tree starts bare');
  assert.notDeepEqual(Array.from(a.api.xmasStory.ornList), ['bauble', 'ginger', 'bow'], 'with another set of ornaments');

  const b = loadModule({ timeLeft: 90 });
  finishTree(b);
  assert.equal(b.api.xmasStory.small, true);
  assert.equal(b.api.xmasStory.snowTree, false);
  assert.equal(b.api.xmasCurrentStep().say, '仲有少少時間。');
  b.playScenes();
  assert.equal(b.api.xmasCurrentStep().say, '幫隔離棵細聖誕樹掛星星。');
  for(let i = 0; i < 5; i++) b.lift();
  assert.equal(b.api.xmasStory.smallStars, 5, 'the small tree takes as many stars as there is time for');
  assert.equal(b.api.xmasStory.topLit, true, 'the big tree stays decorated');
  assert.equal(b.api.XMAS_NEW_TREE_MIN_LEFT_S, 90);
});

test('time up always ends with the lights on, whatever was reached', () => {
  const mid = loadModule();
  mid.api.beginXmasStory(); mid.playScenes(); mid.lift(); mid.lift();
  assert.equal(mid.api.xmasTimeUp(), true);
  assert.equal(mid.api.xmasStory.finale.kind, 'timeup');
  assert.equal(mid.said[mid.said.length - 1].text, '時間到喇，聖誕樹開燈！');
  assert.equal(mid.api.xmasFinaleActive(), true);
  mid.tick(mid.api.XMAS_FINALE_MS - 50); mid.api.updateXmasStory();
  assert.equal(mid.sandbox.ended, 0, 'the result page waits for the lights');
  mid.tick(100); mid.api.updateXmasStory(); mid.api.updateXmasStory();
  assert.equal(mid.sandbox.ended, 1);
  assert.match(mid.api.xmasSummaryText(), /今次掛上 2 件（一棵樹 10 件），聖誕樹已經亮燈。自動掛好：0 次。/);

  const done = loadModule();
  done.api.beginXmasStory();
  for(let i = 0; i < 10; i++){ done.playScenes(); done.lift(); }
  assert.equal(done.api.xmasTimeUp(), true);
  assert.equal(done.api.xmasStory.finale.kind, 'photo');
  assert.equal(done.said[done.said.length - 1].text, '開燈喇，一齊影相！');
  assert.match(done.api.xmasSummaryText(), /今次佈置好 1 棵聖誕樹。自動掛好：0 次。聖誕快樂！/);

  // a lift that is still flying when time runs out is kept
  const fly = loadModule();
  fly.api.beginXmasStory(); fly.playScenes(); fly.api.startXmasAction();
  fly.api.xmasTimeUp();
  assert.equal(fly.api.xmasStory.lights, 1);
  assert.equal(fly.api.xmasFinaleOverdue(), false);
  fly.tick(fly.api.XMAS_FINALE_MS + 1600);
  assert.equal(fly.api.xmasFinaleOverdue(), true, 'a hidden tab cannot get stuck on the lights');
  // nothing in the scene talks about failing
  const shownText = (moduleSrc.match(/'[^'\n]*'/g) || []).join(' ');
  assert.doesNotMatch(shownText, /失敗|未完成|做唔到|輸咗|錯/);
});

test('the season switch: on by default, Level 3, 4 and 5 (not 6), remembered on the device', () => {
  const m = loadModule();
  const { api } = m;
  assert.equal(api.xmasSeasonOn(), true);
  assert.equal(api.xmasAvailableForLevel('3'), true);
  assert.equal(api.xmasAvailableForLevel('4'), true);
  assert.equal(api.xmasAvailableForLevel('5'), true);
  assert.equal(api.xmasAvailableForLevel('6'), false);
  assert.deepEqual(Array.from(api.xmasSeasonThemes(['bowlinglane', 'laundry'], '3')), ['xmastree', 'bowlinglane', 'laundry']);
  api.setXmasSeason(false);
  assert.equal(m.store.get(api.XMAS_SEASON_STORAGE_KEY), 'off');
  assert.equal(api.xmasAvailableForLevel('3'), false);
  assert.deepEqual(Array.from(api.xmasSeasonThemes(['xmastree', 'bowlinglane'], '3')), ['bowlinglane']);
  api.setXmasSeason(true);
  assert.equal(api.xmasAvailableForLevel('3'), true);
  assert.equal(loadModule({ otherFlow: true }).api.xmasAvailableForLevel('3'), false, 'the other flow keeps its fixed list');
  assert.match(html, /id="btnXmasSeason"[^>]*hidden>聖誕主題：開<\/button>/);
  assert.match(html, /if\(themeId === 'xmastree'\) return xmasAvailableForLevel\(level\);/);
});

test('the view is close for the stage line, while hanging and while a character cheers; it moves out only for the finished tree and the picture', () => {
  const { api } = loadModule();
  assert.ok(api.XMAS_ZOOM_MS >= 800 && api.XMAS_ZOOM_MS <= 1000, 'about 0.8–1 s');
  const steps = Array.from(api.buildXmasSteps(1));
  for(const s of steps){
    const v = api.xmasView(s, 0, null);
    if(s.kind === 'rep'){ assert.equal(v.zoom, true, s.action + ' is hung in the close view'); assert.ok(!v.mascot); }
    else if(['praise', 'rest', 'bye'].includes(s.cut)){
      // the character cheers in front of the close view of what was just hung: no moving out
      const st = api.XMAS_STAGES[s.stage];
      assert.equal(v.zoom, true, s.cut + ' keeps the close view');
      assert.equal(v.mascot, true);
      assert.equal(v.action, st.key);
      assert.equal(v.k, st.n - 1, 'the view of the last one hung in that stage');
    }
    else if(s.cut === 'intro'){
      // the stage line is read in the close view of that stage: no moving out between stages
      assert.equal(v.zoom, true, 'the stage line keeps the close view');
      assert.ok(!v.mascot);
      assert.equal(v.action, api.XMAS_STAGES[s.stage].key);
      assert.equal(v.k, 0);
    }
    else assert.equal(v.zoom, false, s.cut + ' starts in the wide view');
  }
  assert.ok(steps.some(x => x.cut === 'done') && steps.some(x => x.cut === 'intro'));
  assert.equal(api.xmasView(steps[1], 0, { kind: 'photo' }).zoom, false, 'the group picture is wide');
  assert.equal(api.xmasView(steps[0], steps[0].ms - 100, null).zoom, true);
});

for(const size of SIZES){
  const tall = size.ch > size.cw;
  test('close view on ' + size.name + ': the tree is large, both edges stay on screen, the star clears the top', () => {
    const { api, sandbox } = loadModule();
    sandbox.gameCanvas.clientWidth = size.cw;
    const X = api.xmasGeometry(size.cw, size.ch);
    const star = api.xmasTopStarRect(X);
    if(tall) assert.ok(star.top >= X.topLimit - 0.5, 'the star sits below the buttons and the banner: ' + star.top + ' vs ' + X.topLimit);
    else{
      // landscape: the whole tree stands in the middle and runs from the top of the picture to the floor
      assert.ok(star.top >= size.ch * 0.01, 'the star is inside the picture');
      assert.equal(X.tree.cx, size.cw / 2, 'the tree stands in the middle');
      const total = X.floorY - star.top;
      assert.ok(total >= size.ch * 0.85, 'the whole tree fills the height: ' + (total / size.ch).toFixed(2));
      // the star never sits under the row of buttons at the top right
      const spikeRight = X.tree.cx + (star.bottom - star.top) * 0.14;
      assert.ok(spikeRight <= size.cw - api.XMAS_HUD_BUTTONS_W || star.top >= api.XMAS_HUD_BUTTONS_H, 'the star clears the buttons');
      assert.ok(star.left >= 140, 'the star clears the score at the top left');
    }
    assert.ok(star.bottom - star.top >= X.tree.h * 0.25, 'the top star is a big one');
    const wide = api.xmasCameraTarget(X, size.cw, size.ch, { zoom: false });
    assert.equal(wide.z, 1);
    assert.equal(api.XMAS_ZOOM_WIDTH_MAX, 0.90);
    for(const st of api.XMAS_STAGES){
      for(let k = 0; k < st.n; k++){
        const C = api.xmasCameraTarget(X, size.cw, size.ch, { zoom: true, action: st.key, k });
        const label = st.key + ' ' + k, share = C.treeW / size.cw;
        assert.ok(C.z >= 1, label + ' never smaller than the wide view');
        assert.ok(share <= api.XMAS_ZOOM_WIDTH_MAX + 0.001, label + ' at most 90% of the width');
        assert.ok(C.sx - C.treeW / 2 >= 0 && C.sx + C.treeW / 2 <= size.cw, label + ' left and right edge on screen');
        // lights and ornaments: the tree takes nearly the whole width on a wide screen (TV, laptop, tablet)
        if(!tall && (st.key === 'lights' || st.key === 'orn')) assert.ok(share >= (size.name === 'ward laptop' ? 0.72 : 0.88), label + ' nearly fills the width: ' + share.toFixed(2));
        else if(st.key !== 'star') assert.ok(share >= 0.55, label + ' fills most of the width: ' + share.toFixed(2));
        // on an upright screen the whole tree is already big, so the star view moves in a little less
        assert.ok(C.treeW > X.tree.w * (tall && st.key === 'star' ? 1.15 : 1.3), label + ' is clearly larger than the wide view: ' + (C.treeW / X.tree.w).toFixed(2));
        if(C.win != null && st.key !== 'star') assert.ok(C.win >= 0.31, label + ' still shows about a third of the tree: ' + C.win.toFixed(2));
        // the place where this one is hung is on screen, between the top buttons and the bottom edge
        const T = api.xmasStepTarget(X, st.key, k), sx = T.x * C.z + C.ox, sy = T.y * C.z + C.oy;
        assert.ok(size.ch * C.z + C.oy >= size.ch - 0.5, label + ' never looks below the promenade floor');
        assert.ok(sx > 0 && sx < size.cw, label + ' landing place x on screen');
        assert.ok(sy > X.g.hudTop && sy < X.baseY, label + ' landing place y on screen: ' + sy);
      }
    }
  });

  test('corner character on ' + size.name + ': never over a decoration, the landing place or the one in the hand', () => {
    const m = loadModule();
    const { api, sandbox } = m;
    sandbox.gameCanvas.clientWidth = size.cw;
    const X = api.xmasGeometry(size.cw, size.ch), T = X.tree, pad = 2;
    const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    const around = (q, f) => ({ left: q.x - q.h * f, right: q.x + q.h * f, top: q.y - q.h * f, bottom: q.y + q.h * f });
    api.beginXmasStory();
    let shown = 0, total = 0;
    for(let i = 0; i < 10; i++){
      m.playScenes();
      const step = api.xmasCurrentStep();
      // what is already on the tree, plus the one being hung now (worked out here, not taken from the game)
      const onTree = [];
      const rings = api.xmasStory.lights + (step.action === 'lights' ? 1 : 0);
      for(let r = 0; r < rings; r++){
        for(let u = 0; u <= 1.0001; u += 0.05){ const p = X.ringPoint(T, r, u); onTree.push(around({ x: p.x, y: p.y, h: T.h * 0.038 }, 0.5)); }
      }
      Array.from(api.xmasStory.orns).forEach((id, j) => { if(id) onTree.push(around(X.ornSpot(j), 0.36)); });
      if(step.action === 'orn') onTree.push(around(X.ornSpot(step.k), 0.36));
      Array.from(api.xmasStory.gifts).forEach((id, j) => { if(id) onTree.push(around(X.giftSpot(j), 0.40)); });
      if(step.action === 'gift') onTree.push(around(X.giftSpot(step.k), 0.40));
      if(step.action === 'star') onTree.push(around(X.starPoint(step.k), 0.40), around(X.starPoint(step.k + 1), 0.40));
      api.startXmasAction();
      const pk = api.xmasStory.peek;
      if(pk){
        const now = api.xmasCameraTarget(X, size.cw, size.ch, { zoom: true, action: step.action, k: step.k });
        const next = pk.next ? api.xmasCameraTarget(X, size.cw, size.ch, { zoom: true, action: pk.next.action, k: pk.next.k }) : null;
        const cams = [now, next].filter(Boolean);
        const avoid = api.xmasPeekAvoid(X, step.action, step.k, pk.next);
        assert.equal(!!avoid.allowTree, !tall, 'only a wide screen lets the character stand in front of the branches');
        const held = avoid.screen[0];
        for(const who of api.XMAS_CHARS){
          const plan = api.xmasPeekPlan(X, size.cw, size.ch, who, cams, avoid, { w: 190, h: 60, tail: 16, font: 34 });
          total++;
          if(!plan.char) continue;
          shown++;
          const label = step.action + ' ' + step.k + ' ' + who;
          const parts = [plan.char.rect].concat(plan.bubble ? [plan.bubble] : []);
          for(const R of parts){
            assert.ok(R.right <= size.cw + 0.5 && R.bottom <= X.baseY + 0.5, label + ' stays on screen');
            assert.equal(hit(R, held), false, label + ' is clear of the decoration in the hand');
            for(const C of cams){
              for(const q of onTree){
                const S = { left: q.left * C.z + C.ox, right: q.right * C.z + C.ox, top: q.top * C.z + C.oy, bottom: q.bottom * C.z + C.oy };
                assert.equal(hit(R, S), false, label + ' does not cover a decoration');
              }
            }
          }
          if(tall){
            // upright screen: the character still stands beside the tree, not on it
            const R = plan.char.rect;
            for(const C of cams){
              for(let y = R.top; y <= R.bottom; y += 4){
                const fy = ((y - C.oy) / C.z - T.top) / T.h, e = api.xmasTreeEdge(fy);
                if(e > 0) assert.ok(T.cx * C.z + C.ox + T.w * e * C.z <= R.left + pad, label + ' is beside the tree, not on it');
              }
            }
          }
        }
      }
      m.tick(api.XMAS_ACTION_MS + 1); api.updateXmasAction();
      m.tick(api.XMAS_PEEK_MS); api.updateXmasAction(); api.updateXmasStory();
    }
    assert.ok(total >= 24, 'six cheers, four characters each');
    assert.equal(shown, total, 'the character has room on every lift: ' + shown + '/' + total);
  });
}

test('end of a stage: a large character hops in from one side, cheers at the right in front of the close view of the tree, then hops out the other side', () => {
  const m = loadModule();
  const { api } = m;
  assert.equal(api.XMAS_PRAISE_MS, api.XMAS_WALK_IN_MS + api.XMAS_WALK_TALK_MS);
  assert.ok(api.XMAS_WALK_IN_MS >= 1000 && api.XMAS_WALK_IN_MS <= 1800, 'the way in is short');
  assert.ok(api.XMAS_WALK_OUT_MS >= 1000 && api.XMAS_WALK_OUT_MS <= 1800, 'the way out is short');
  assert.ok(api.XMAS_WALK_TALK_MS >= 2400, 'there is time for the spoken line');
  assert.ok(api.XMAS_WALK_HOP_MS >= 334, 'no more than three hops a second');
  // the side alternates from stage to stage and from tree to tree
  assert.deepEqual([0, 1, 2].map(s => api.xmasWalkSide(s, 0)), ['left', 'right', 'left']);
  assert.deepEqual([0, 1, 2].map(s => api.xmasWalkSide(s, 1)), ['right', 'left', 'right']);
  for(const size of SIZES){
    const X = api.xmasGeometry(size.cw, size.ch), T = X.tree, label = ' (' + size.name + ')';
    for(let si = 0; si < 3; si++){
      const who = api.XMAS_STAGES[si].who;
      for(const side of ['left', 'right']){
        const pose = (cut, ms) => api.xmasWalkPose(X, size.cw, who, side, cut, ms, 5000 + ms);
        const start = pose('praise', 0), half = start.w / 2;
        // starts completely outside the picture on its own side
        if(side === 'left') assert.ok(start.x + half <= 0, who + ' starts off the left edge' + label);
        else assert.ok(start.x - half >= size.cw, who + ' starts off the right edge' + label);
        assert.equal(start.phase, 'in');
        // moves steadily towards its spot, hopping, feet never below the floor
        let prev = start.x, top = 0;
        for(let t = 50; t < api.XMAS_WALK_IN_MS; t += 50){
          const q = pose('praise', t);
          assert.ok(side === 'left' ? q.x > prev : q.x < prev, 'keeps moving in' + label);
          assert.ok(q.lift >= 0 && q.lift <= q.h * 0.16, 'small hops' + label);
          top = Math.max(top, q.lift); prev = q.x;
        }
        assert.ok(top > start.h * 0.08, 'it really hops' + label);
        // then stays on its spot, dancing on the spot, while it speaks and while the patient rests
        for(const [cut, t] of [['praise', api.XMAS_WALK_IN_MS], ['praise', api.XMAS_PRAISE_MS - 1], ['rest', 0], ['rest', 5000]]){
          const q = pose(cut, t);
          assert.equal(q.x, X.stage.x, 'stays on its spot' + label);
          assert.ok(q.lift >= 0 && q.lift <= q.h * 0.10, 'gentle bounce' + label);
          assert.equal(q.phase, cut === 'rest' ? 'rest' : 'talk');
        }
        // the spot is at the right of the picture, in front of the tree; the character keeps its large size and is fully on screen
        assert.ok(X.stage.x - half >= 0 && X.stage.x + half <= size.cw, who + ' stands inside the picture' + label);
        assert.ok(X.stage.x + X.stage.w / 2 + X.stage.sway <= size.cw, 'room at the right edge' + label);
        if(!X.portrait) assert.ok(X.stage.x - X.stage.w / 2 >= size.cw * 0.5, 'in the right half of the picture' + label);
        assert.ok(X.stage.bottom <= X.baseY && X.stage.bottom > size.ch * 0.94, 'feet on the promenade floor' + label);
        assert.ok(X.stage.h >= size.ch * (X.portrait ? 0.50 : 0.60), who + ' is large: ' + (X.stage.h / size.ch).toFixed(2) + label);
        // room above the head for the speech bubble, below the top buttons
        assert.ok(X.stage.bottom - X.stage.h - X.bubbleFont * 3.7 >= X.topLimit - 1, 'room for the speech bubble' + label);
        // the view stays close and only moves aside: same size as while hanging, most of the character is clear of the tree
        const st = api.XMAS_STAGES[si];
        const hang = api.xmasCameraTarget(X, size.cw, size.ch, { zoom: true, action: st.key, k: st.n - 1 });
        const cheer = api.xmasCameraTarget(X, size.cw, size.ch, { zoom: true, action: st.key, k: st.n - 1, mascot: true });
        assert.equal(cheer.z, hang.z, 'no moving out' + label);
        assert.equal(cheer.oy, hang.oy, 'no moving up or down' + label);
        assert.ok(cheer.shift >= 0 && cheer.ox === hang.ox - cheer.shift, 'only moves aside' + label);
        const treeL = cheer.sx - cheer.treeW / 2, treeRt = cheer.sx + cheer.treeW / 2;
        assert.ok(treeL >= -cheer.treeW * api.XMAS_STAGE_TREE_CUT - 0.5, 'only the outer edge of the tree leaves the picture' + label);
        const covered = Math.max(0, treeRt - (X.stage.x - X.stage.w / 2)) / X.stage.w;
        if(!X.portrait) assert.ok(covered <= 0.5, 'most of the character is beside the tree, not over it: ' + covered.toFixed(2) + label);
        assert.ok(treeRt > X.stage.x - X.stage.w / 2 - X.stage.sway || cheer.shift === 0, 'it stands in front of the tree, not far from it' + label);
        // leaves on the other side until it is completely gone
        const go = pose('bye', 0), gone = pose('bye', api.XMAS_WALK_OUT_MS);
        assert.equal(go.x, X.stage.x);
        assert.equal(go.phase, 'out');
        if(side === 'left') assert.ok(gone.x - half >= size.cw, who + ' leaves by the right edge' + label);
        else assert.ok(gone.x + half <= 0, who + ' leaves by the left edge' + label);
      }
    }
  }
  // the line is spoken once the character has arrived; the way out is silent and the next stage waits for it
  api.beginXmasStory();
  m.playScenes();
  for(let i = 0; i < 3; i++){ m.lift(); if(i < 2){ m.tick(1700); api.updateXmasStory(); } }
  assert.equal(api.xmasCurrentStep().cut, 'praise');
  const before = m.said.length;
  m.tick(api.XMAS_WALK_IN_MS - 200); api.updateXmasStory();
  assert.equal(m.said.length, before, 'nothing is said while it is still hopping in');
  assert.equal(api.xmasWaitingForLift(), false, 'a rest: the 15-second clock is not running');
  m.tick(250); api.updateXmasStory();
  assert.equal(m.said[m.said.length - 1].text, '嘩，越嚟越靚喎！');
  assert.equal(m.said[m.said.length - 1].priority, 'praise');
  m.tick(api.XMAS_WALK_TALK_MS); api.updateXmasStory();
  assert.equal(api.xmasCurrentStep().cut, 'bye');
  const afterLine = m.said.length;
  m.tick(api.XMAS_WALK_OUT_MS - 100); api.updateXmasStory();
  assert.equal(api.xmasCurrentStep().cut, 'bye');
  assert.equal(m.said.length, afterLine, 'the way out is silent');
  assert.equal(api.xmasView(api.xmasCurrentStep(), 0, null).zoom, true, 'the close view stays while it leaves');
  m.tick(150); api.updateXmasStory();
  assert.equal(api.xmasCurrentStep().cut, 'intro');
  assert.equal(m.said[m.said.length - 1].text, '跟住掛上聖誕波同公仔！');
  // the lift that ends a stage keeps the next lift waiting until the character has left
  assert.ok(api.xmasStory.rewardMs >= api.XMAS_ACTION_MS + api.XMAS_PRAISE_MS + api.XMAS_WALK_OUT_MS);
});

test('the hanging view is plain: no marker ring, no box and no dotted line, only the tree and the one in the hand', () => {
  assert.doesNotMatch(moduleSrc, /drawXmasLitSpot|drawXmasBox|drawLaundryPath\(/);
  const { api } = loadModule();
  assert.ok(api.XMAS_HOLD_SCALE >= 1.2, 'the one in the hand is drawn larger on a wide screen');
});

test('calm lights: the glow is slow, the picture flashes once and nothing from the camera is kept', () => {
  const { api } = loadModule();
  assert.ok(api.XMAS_GLOW_PERIOD_MS >= 1000, 'at most one glow per second');
  assert.ok(api.XMAS_SNOW_MAX <= 40);
  assert.doesNotMatch(moduleSrc, /toDataURL|getImageData|captureStream|MediaRecorder|drawImage\(video/);
  assert.doesNotMatch(moduleSrc, /\(\?<[=!]/, 'no lookbehind (older tablets)');
});

test('a reward layer only: the scene reads the shoulder state and never changes the decision', () => {
  assert.doesNotMatch(moduleSrc, /shoulderFlexionState\.[A-Za-z]+\s*(=[^=]|\+\+|--|\+=|-=)/);
  assert.doesNotMatch(moduleSrc, /shoulderFlexionController|selectedTargetDeg\s*=|minHandDetectionConfidence|numHands/);
  // the lift itself is still decided where it always was; the scene only hears about it
  assert.match(html, /if\(shoulderFlexionState\.targetReady&&!shoulderFlexionCycleAwarded\)\{\s*shoulderFlexionCycleAwarded=true;/);
  assert.match(html, /if\(isXmasTreeTheme\(\)\)startXmasAction\(\); \/\/ v149/);
  assert.match(html, /if\(timeLeft <= 0 && !xmasTimeUp\(\)\)/);
  assert.match(html, /const xmasLine=isXmasAnyGame\(\)\?xmasSummaryText\(\):'';/);
  // shared settings that must not move
  assert.match(html, /const PUBLIC_GAME_WORK_INTERVAL_MS = 1000 \/ 30;/);
  assert.match(html, /const PUBLIC_CANVAS_MAX_EDGE = 1600;/);
  assert.match(html, /runningMode:\s*"VIDEO"/);
});

test('the scene is on the game list with a cover picture and English text', () => {
  assert.match(html, /xmastree: mkTheme\(\{[\s\S]{0,200}id:'xmastree',title:'佈置聖誕樹'/);
  assert.match(html, /thumbnail:'img\/xmas\/cover\.jpg'/);
  assert.match(html, /xmastree:'掛聖誕飾物'/);
  for(const zh of ['佈置聖誕樹', '聖誕主題：開', '聖誕主題：關', '每舉一次掛一件：圍燈飾、掛飾物、放禮物，最後把大星星放上樹頂',
    '舉高隻手，圍一圈燈飾', '舉高隻手，掛一件飾物', '舉高隻手，放一份禮物', '舉高隻手，升高粒星星', '放低隻手抖一抖。',
    '聖誕樹佈置好喇，聖誕快樂！', '做得好，再佈置多一棵。', '仲有少少時間。', '幫隔離棵細聖誕樹掛星星。', '開燈喇，一齊影相！',
    '時間到喇，聖誕樹開燈！', '好靚呀！', '好嘢！', '繼續加油！', '啱晒位！']){
    assert.ok(localization.includes("'" + zh + "':"), 'English for ' + zh);
  }
  const { api } = loadModule();
  for(const st of api.XMAS_STAGES){
    for(const zh of [st.intro, st.praise]) assert.ok(localization.includes("'" + zh + "':"), 'English for ' + zh);
  }
  const en = loadModule({ english: true });
  en.api.beginXmasStory(); en.playScenes(); en.lift();
  assert.match(en.api.xmasSummaryText(), /^Christmas tree: 1 of 10 decorations hung today, and the tree lights are on\. Hung automatically: 0\.$/);
});

test('the pictures ship with the scene and stay small', () => {
  const { api } = loadModule();
  const names = ['tree', 'tree_snow', 'star_top', 'star_small'].concat(Array.from(api.XMAS_ORN_POOL), Array.from(api.XMAS_GIFT_POOL), Array.from(api.XMAS_CHARS));
  assert.equal(new Set(names).size, 17);
  let total = 0;
  for(const n of names){
    const file = path.join(root, 'img/xmas', n + '.png');
    assert.equal(existsSync(file), true, 'img/xmas/' + n + '.png');
    const size = statSync(file).size;
    assert.ok(size > 3000 && size < 70000, n + ' is compact: ' + size);
    total += size;
  }
  const cover = statSync(path.join(root, 'img/xmas/cover.jpg')).size;
  assert.ok(cover > 5000 && cover < 40000, 'cover is compact: ' + cover);
  assert.ok(total + cover < 320 * 1024, 'the whole scene stays under 320 KB: ' + (total + cover));
});

// reads an 8-bit palette picture: returns width, height and a function giving [r,g,b,a] of a pixel
function readPalettePicture(file){
  const buf = readFileSync(file);
  let at = 8, plte = null, trns = null, ihdr = null; const parts = [];
  while(at < buf.length){
    const len = buf.readUInt32BE(at), type = buf.toString('latin1', at + 4, at + 8), data = buf.subarray(at + 8, at + 8 + len);
    if(type === 'IHDR') ihdr = data; else if(type === 'PLTE') plte = data; else if(type === 'tRNS') trns = data; else if(type === 'IDAT') parts.push(data);
    at += 12 + len;
  }
  const w = ihdr.readUInt32BE(0), h = ihdr.readUInt32BE(4);
  assert.equal(ihdr[8], 8, 'eight bits a pixel'); assert.equal(ihdr[9], 3, 'palette picture'); assert.equal(ihdr[12], 0, 'not interlaced');
  const raw = inflateSync(Buffer.concat(parts)), px = Buffer.alloc(w * h);
  for(let y = 0; y < h; y++){
    const f = raw[y * (w + 1)], row = y * (w + 1) + 1;
    for(let x = 0; x < w; x++){
      const a = x > 0 ? px[y * w + x - 1] : 0, b = y > 0 ? px[(y - 1) * w + x] : 0, c = x > 0 && y > 0 ? px[(y - 1) * w + x - 1] : 0;
      let add = 0;
      if(f === 1) add = a; else if(f === 2) add = b; else if(f === 3) add = (a + b) >> 1;
      else if(f === 4){ const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); add = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      px[y * w + x] = (raw[row + x] + add) & 255;
    }
  }
  return { w, h, at: (x, y) => { const i = px[y * w + x]; return [plte[i * 3], plte[i * 3 + 1], plte[i * 3 + 2], trns && i < trns.length ? trns[i] : 255]; } };
}

test('the tree stands on one thick wooden trunk: no tub under it, and the picture keeps its size', () => {
  const { api } = loadModule();
  for(const [name, W, H] of [['tree.png', 601, 900], ['tree_snow.png', 608, 900]]){
    const P = readPalettePicture(path.join(root, 'img/xmas', name));
    assert.equal(P.w, W, name + ' keeps its width'); assert.equal(P.h, H, name + ' keeps its height');
    const span = fy => {
      const y = Math.round(H * fy); let lo = -1, hi = -1, wood = 0, n = 0;
      for(let x = 0; x < W; x++){ const [r, g, b, a] = P.at(x, y); if(a < 128) continue; if(lo < 0) lo = x; hi = x; n++; if(r > g && g > b) wood++; }
      return { w: (hi - lo + 1) / W, mid: (lo + hi) / 2 / W, wood: wood / Math.max(1, n), solid: n / Math.max(1, hi - lo + 1) };
    };
    let last = 0;
    for(const fy of [0.88, 0.91, 0.94, 0.97, 0.99]){
      const s = span(fy), label = ' (' + name + ' at ' + fy + ')';
      assert.ok(s.solid > 0.99, 'one solid trunk' + label);
      assert.ok(s.wood > 0.85, 'it is wood coloured' + label);
      assert.ok(s.w > 0.22 && s.w < 0.36, 'a thick trunk, about a quarter of the picture: ' + s.w.toFixed(3) + label);
      assert.ok(Math.abs(s.mid - 0.5) < 0.02, 'under the middle of the tree' + label);
      assert.ok(s.w >= last - 0.004, 'a trunk gets wider towards the ground, a tub gets narrower' + label);
      last = s.w;
      // the outline table used for placing characters and bubbles covers the trunk
      assert.ok(api.xmasTreeEdge(fy) >= s.w / 2 - 0.005, 'the outline table covers the trunk' + label);
    }
    // the trunk reaches the bottom of the picture, so the tree stands on the floor
    assert.ok(span(0.993).w > 0.25, name + ' stands on the ground');
  }
  // without the picture a plain brown trunk is drawn, not a red tub
  const body = moduleSrc.slice(moduleSrc.indexOf('function drawXmasTreeBody('), moduleSrc.indexOf('function drawXmasTreeBody(') + 1600);
  assert.equal(body.includes('#c0392b'), false);
  assert.match(body, /ctx\.fillStyle='#8d5c34'; ctx\.fillRect\(T\.cx-T\.w\*0\.13,T\.top\+T\.h\*0\.82,T\.w\*0\.26,T\.h\*0\.18\);/);
});

test('Father Christmas smiles with his eyes, and his mouth is on the white beard', () => {
  const P = readPalettePicture(path.join(root, 'img/xmas/santa.png'));
  assert.equal(P.w, 221); assert.equal(P.h, 300);
  const kind = (x, y) => { const [r, g, b, a] = P.at(x, y);
    if(a < 128) return 'clear'; if(Math.max(r, g, b) < 100) return 'dark';
    if(r > 225 && g > 205 && b > 190) return 'white'; if(r > 225 && g > 150 && g < 215 && b < 190) return 'skin'; return 'other'; };
  // the mouth: a dark smile with white beard above it, below it and inside its curve
  assert.equal(kind(114, 104), 'dark', 'the bottom of the smile');
  assert.equal(kind(114, 98), 'white', 'white beard inside the smile');
  assert.equal(kind(114, 110), 'white', 'white beard under the smile');
  assert.equal(kind(103, 96), 'dark', 'left end of the smile'); assert.equal(kind(126, 96), 'dark', 'right end of the smile');
  for(let y = 90; y <= 112; y++) for(let x = 100; x <= 129; x++) assert.notEqual(kind(x, y), 'skin', 'no bare skin around the mouth at ' + x + ',' + y);
  // the eyes: two arches (dark on top, skin in the middle), not two dots
  for(const cx of [94, 135]){
    assert.equal(kind(cx, 74), 'dark', 'top of the arch');
    assert.equal(kind(cx, 80), 'skin', 'open underneath, so it reads as a smiling eye');
    assert.equal(kind(cx - 6, 80), 'dark', 'left foot of the arch'); assert.equal(kind(cx + 6, 80), 'dark', 'right foot of the arch');
  }
  // the cheeks and the forehead are still skin
  assert.equal(kind(114, 72), 'skin'); assert.equal(kind(84, 86), 'skin'); assert.equal(kind(146, 86), 'skin');
});

test('the hand under the decoration is the Level 5 open palm: the same palm, the same size, the same lettering', () => {
  const { api } = loadModule();
  assert.equal(api.XMAS_HAND_EMOJI, '✋🏻');
  assert.equal(api.XMAS_HAND_OPEN_SCALE, 1.5);
  const rest = html.slice(0, modStart) + html.slice(modEnd);
  // Level 5 draws its open palm one and a half times its closed hand; the tree scene uses the very same numbers
  assert.match(rest, /const handEmoji = fistShown \? '✊🏻' : '✋🏻';/);
  assert.match(rest, /: Math\.max\(104,Math\.min\(124,Math\.min\(cw,ch\)\*\.16\)\);/);
  assert.match(rest, /const handSize=fistShown \? closedHandSize : closedHandSize\*1\.5;/);
  assert.match(rest, /ctx\.font = `\$\{Math\.round\(handSize\)\}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`;/);
  assert.match(moduleSrc, /function xmasHandSize\(cw,ch\)\{ return Math\.max\(104,Math\.min\(124,Math\.min\(cw,ch\)\*\.16\)\)\*XMAS_HAND_OPEN_SCALE; \}/);
  assert.match(moduleSrc, /ctx\.font=`\$\{Math\.round\(size\)\}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`;/);
  // the palm is drawn first and the decoration after it, so the whole decoration stays in view, resting on the palm
  const handAt = moduleSrc.indexOf('drawXmasHand(ctx,cw,ch,p.x,p.y+xmasHandDrop(act,carry,cw,ch));');
  assert.ok(handAt > 0);
  const garlandAt = moduleSrc.indexOf('drawXmasGarlandItem(ctx,p.x,p.y,carry,palette);', handAt);
  const spriteAt = moduleSrc.indexOf('drawXmasSprite(ctx,id,p.x,p.y,carry);', handAt);
  assert.ok(garlandAt > handAt && garlandAt - handAt < 200, 'the lights are drawn right after the palm');
  assert.ok(spriteAt > handAt && spriteAt - handAt < 300, 'the decoration is drawn right after the palm');
  assert.equal(moduleSrc.split('drawXmasHand(ctx,cw,ch,p.x').length - 1, 1, 'one hand only');
  assert.equal(moduleSrc.includes('drawLaundryHand('), false, 'the tree scene no longer uses the palm picture');
  assert.ok(rest.includes('function drawLaundryHand(ctx,L,x,y){'), 'the laundry scene keeps its own hand');
  // drawn once, upright, and it leaves the drawing state as it found it
  const calls = []; let depth = 0;
  const ctx = { save(){ depth++; }, restore(){ depth--; }, fillText(t, x, y){ calls.push({ t, x, y, font: this.font, alpha: this.globalAlpha, fill: this.fillStyle, align: this.textAlign, base: this.textBaseline }); } };
  for(const size of SIZES){
    const label = ' (' + size.name + ')', hs = api.xmasHandSize(size.cw, size.ch);
    assert.ok(hs >= 156 && hs <= 186, 'Level 5 open palm size' + label);
    calls.length = 0; api.drawXmasHand(ctx, size.cw, size.ch, 200, 300);
    assert.equal(calls.length, 1); assert.equal(depth, 0);
    assert.equal(calls[0].t, '✋🏻'); assert.equal(calls[0].x, 200); assert.ok(Math.abs(calls[0].y - 300) < hs * 0.05);
    assert.equal(calls[0].align, 'center'); assert.equal(calls[0].base, 'middle'); assert.ok(calls[0].alpha > 0.9);
    assert.equal(calls[0].fill, '#000', 'a solid fill, so the hand is never see-through');
    assert.ok(calls[0].font.startsWith(Math.round(hs) + 'px '));
    // while waiting at the bottom left, the whole hand is on the screen
    const X = api.xmasGeometry(size.cw, size.ch), css = X.g ? X.g.cssScale : 1;
    for(const [act, share] of [['lights', 0.62], ['small', 0.60], ['orn', 0.78], ['gift', 0.78]]){
      const carry = X.gs * share * (X.portrait ? 1 : api.XMAS_HOLD_SCALE);
      const drop = api.xmasHandDrop(act, carry, size.cw, size.ch);
      const itemY = Math.min(X.box.mouth.y, X.baseY - 6 * (css || 1) - drop - hs * 0.5), y = itemY + drop;
      assert.ok(y + hs * 0.5 <= X.baseY + 0.5, 'the hand does not go below the picture' + label);
      // the fingertips only just reach the bottom of the decoration, so the palm does not hide it
      const half = carry * (act === 'lights' ? 0.25 : 0.5);
      assert.ok(y - hs * 0.5 >= itemY + half - hs * 0.2, 'the palm sits under the decoration' + label + ' ' + act);
      assert.ok(y - hs * 0.5 <= itemY + half, 'the palm touches the decoration' + label + ' ' + act);
      assert.ok(itemY - carry * 0.5 >= size.ch * 0.25, 'the decoration stays in the lower part of the screen' + label + ' ' + act);
      const x = Math.max(carry * 0.72 + size.cw * 0.01, hs * 0.5 + size.cw * 0.01);
      assert.match(moduleSrc, /const minX=Math\.max\(carry\*0\.72\+cw\*0\.01,hs\*0\.5\+cw\*0\.01\);/);
      assert.match(moduleSrc, /const y0=Math\.min\(X\.box\.mouth\.y,X\.baseY-6\*css-xmasHandDrop\(act,carry,cw,ch\)-hs\*0\.5\);/);
      assert.ok(x - hs * 0.5 >= 0, 'the hand does not go off the left edge' + label);
    }
  }
});

test('the tree stands on the Victoria Harbour promenade and the laundry room is untouched', () => {
  const { api } = loadModule();
  assert.equal(api.XMAS_BG_SRC, 'img/xmas/harbour_bg.jpg');
  assert.match(moduleSrc, /drawXmasBackground\(ctx,cw,ch,X\.portrait,cam\);/);
  assert.equal(moduleSrc.includes('imgLaundryBedroomBg'), false, 'the tree scene no longer draws the room');
  assert.equal(moduleSrc.includes('laundry_bedroom_bg'), false);
  const rest = html.slice(0, modStart) + html.slice(modEnd);
  assert.ok(rest.includes('imgLaundryBedroomBg'), 'the laundry scene keeps its own room picture');
  const file = path.join(root, api.XMAS_BG_SRC);
  assert.equal(existsSync(file), true);
  const buf = readFileSync(file);
  assert.equal(buf[0], 0xff); assert.equal(buf[1], 0xd8);
  assert.ok(buf.length > 30000 && buf.length < 160 * 1024, 'harbour picture is compact: ' + buf.length);
});

test('the harbour picture fills every screen and the tree trunk stands on the promenade floor', () => {
  const { api } = loadModule();
  const IW = 1280, IH = 720;
  for(const size of SIZES){
    const portrait = size.ch > size.cw, label = ' (' + size.name + ')';
    const R = api.xmasBgRect(size.cw, size.ch, portrait, IW, IH);
    assert.ok(R.x <= 0.5 && R.x + R.w >= size.cw - 0.5, 'fills the width' + label);
    assert.ok(R.y <= 0.5, 'fills the height' + label);
    assert.ok(Math.abs(R.y + R.h - size.ch) < 0.5, 'the floor is at the bottom edge' + label);
    assert.ok(Math.abs(R.w / R.h - IW / IH) < 1e-6, 'not stretched' + label);
    const floorTop = R.y + R.h * 0.80;
    const T = api.xmasGeometry(size.cw, size.ch).tree;
    assert.ok(T.top + T.h > floorTop, 'the trunk reaches the floor' + label);
    assert.ok(T.top < floorTop, 'the tree rises above the water line' + label);
    // the tallest tower (about 73% across the picture) stays on screen
    const tower = R.x + R.w * 0.73;
    assert.ok(tower > size.cw * 0.05 && tower < size.cw * 0.95, 'the tall tower is visible' + label);
  }
  assert.ok(api.xmasBgFocusX(true) > api.xmasBgFocusX(false), 'upright screens look at the right part of the skyline');
});

test('the harbour fades back while the patient is working and never hides the scene when the picture is missing', () => {
  const { api } = loadModule();
  assert.equal(api.xmasBgWash(1), api.XMAS_BG_WASH);
  assert.equal(api.xmasBgWash(undefined), api.XMAS_BG_WASH);
  let prev = 0;
  for(let z = 1; z <= 5; z += 0.25){
    const w = api.xmasBgWash(z);
    assert.ok(w >= prev - 1e-9, 'closer is never more vivid');
    assert.ok(w <= api.XMAS_BG_WASH + api.XMAS_BG_WASH_ZOOM + 1e-9 && w < 0.5, 'still a visible harbour at zoom ' + z);
    prev = w;
  }
  assert.ok(api.xmasBgWash(2.5) > api.xmasBgWash(1) + 0.15, 'clearly paler when zoomed in');
  // picture not loaded yet: plain sky and floor colours are painted, nothing throws
  const calls = [];
  const ctx = { set fillStyle(v){ calls.push(['style', v]); }, fillRect: (...a) => { calls.push(['rect', ...a]); },
    drawImage: () => { calls.push(['image']); }, save(){}, restore(){}, translate(){}, scale(){} };
  api.drawXmasBackground(ctx, 1600, 900, false, null);
  const rects = calls.filter(c => c[0] === 'rect');
  assert.equal(rects.length, 2);
  assert.deepEqual(rects[0].slice(1), [0, 0, 1600, 900]);
  assert.ok(Math.abs(rects[1][2] - 900 * api.XMAS_BG_FLOOR_AT) < 1 && Math.abs(rects[1][2] + rects[1][4] - 900) < 1, 'floor colour below the floor line');
  assert.deepEqual(calls.filter(c => c[0] === 'style').map(c => c[1]), [api.XMAS_BG_SKY, api.XMAS_BG_FLOOR]);
  assert.equal(calls.some(c => c[0] === 'image'), false);
  // zoomed in on the top of the tree: the floor is off screen, only sky is painted
  const up = [];
  const ctx2 = { set fillStyle(v){}, fillRect: (...a) => { up.push(a); }, drawImage(){}, save(){}, restore(){}, translate(){}, scale(){} };
  api.drawXmasBackground(ctx2, 1600, 900, false, { z: 2.5, ox: -900, oy: 0 });
  assert.equal(up.length, 1);
});

// v170: on Level 3 / 4 the dance break is the "rest after every 10 lifts": same character, same dance, but it comes
// after the tenth lift and lasts the chosen 20 or 30 seconds. The four tests below keep the two-minute rule covered
// (it is what Level 5 / 6 still use) by switching the shoulder level off in the harness.
test('Level 3 / 4 (v170): the dance break comes after every ten lifts and lasts the chosen rest', () => {
  const m = loadModule();
  const { api, sandbox } = m;
  assert.equal(api.SHOULDER_REST_EVERY_REPS, 10);
  api.beginXmasStory(); m.playScenes();
  // two minutes of play no longer bring the dance
  api.xmasStory.playMs = api.XMAS_DANCE_EVERY_MS + 5000;
  assert.equal(api.xmasDanceDue(), false);
  for(let i = 0; i < 8; i++){ m.lift(); m.playScenes(); }
  assert.equal(api.xmasStory.danceCount, 0, 'eight lifts: no break yet');
  assert.equal(api.shoulderRest.lifts, 8);
  assert.equal(api.xmasCurrentStep().kind, 'rep');
  // the ninth lift is the first of the two for the star; the tenth would finish the tree, so make the ninth the tenth
  api.shoulderRest.lifts = 9;
  m.lift();
  const d = api.xmasCurrentStep();
  assert.equal(d.cut, 'dance');
  assert.equal(d.ms, api.XMAS_WALK_IN_MS + 30000);
  assert.equal(d.say, '休息三十秒，放低隻手。');
  assert.equal(api.shoulderRest.lifts, 0, 'the count starts again');
  assert.equal(api.shoulderRest.count, 1);
  assert.equal(api.xmasStory.danceCount, 1);
  m.run(api.XMAS_WALK_IN_MS + 100);
  assert.equal(m.said[m.said.length - 1].text, '休息三十秒，放低隻手。');
  // a lift during the dance is not counted towards the next rest
  m.lift();
  assert.equal(api.shoulderRest.lifts, 0);
  // the chosen 20 seconds
  const t = loadModule();
  t.sandbox.state.shoulderRestSec = 20;
  t.api.beginXmasStory(); t.playScenes();
  t.api.shoulderRest.lifts = 9; t.lift();
  assert.equal(t.api.xmasCurrentStep().cut, 'dance');
  assert.equal(t.api.xmasCurrentStep().ms, t.api.XMAS_WALK_IN_MS + 20000);
  assert.equal(t.api.xmasCurrentStep().say, '休息二十秒，放低隻手。');
  // less than a minute left: no break
  const late = loadModule({ timeLeft: 59 });
  late.api.beginXmasStory(); late.playScenes();
  late.api.shoulderRest.lifts = 9; late.lift();
  assert.equal(late.api.xmasStory.danceCount, 0);
  assert.equal(late.api.xmasCurrentStep().kind, 'rep');
  // the other flow keeps the old rule
  assert.match(moduleSrc, /if\(isShoulderFlexionLevel\(\)\) return shoulderRestDue\(\);/);
  assert.match(moduleSrc, /return xmasStory\.playMs>=XMAS_DANCE_EVERY_MS&&!!state\.running&&timeLeft>=XMAS_DANCE_MIN_LEFT_S;/);
  void sandbox;
});

test('Level 3 / 4 (v170): when the tenth lift finishes the tree, the celebration comes first, then the dance break, then the next tree', () => {
  const m = loadModule({ timeLeft: 400 });
  const { api, sandbox } = m;
  api.beginXmasStory();
  for(let i = 0; i < api.XMAS_TREE_REPS - 1; i++){ m.playScenes(); m.lift(); }
  m.playScenes();
  assert.equal(api.shoulderRest.lifts, 9);
  // the tenth lift: the game holds the next lift back until the celebration is over
  const cur = api.xmasCurrentStep();
  api.shoulderRest.lifts++;
  api.startXmasAction();
  sandbox.shoulderRewardCycle.active = true; sandbox.shoulderRewardCycle.finishAtMs = m.now() + api.xmasStory.rewardMs;
  m.tick(api.XMAS_ACTION_MS + 1); api.updateXmasAction();
  assert.equal(cur.kind, 'rep');
  assert.equal(api.xmasCurrentStep().cut, 'done', 'the celebration is not held up');
  assert.equal(api.xmasStory.danceCount, 0);
  assert.equal(api.xmasStory.rounds, 1);
  const finishBefore = sandbox.shoulderRewardCycle.finishAtMs;
  for(let i = 0; i < 400 && api.xmasCurrentStep().cut === 'done'; i++){ m.tick(200); api.updateXmasStory(); }
  const d = api.xmasCurrentStep();
  assert.equal(d.cut, 'dance', 'the break follows the celebration, in front of the finished tree');
  assert.equal(d.ms, api.XMAS_WALK_IN_MS + 30000);
  assert.equal(d.say, '休息三十秒，放低隻手。');
  assert.equal(api.xmasStory.danceCount, 1);
  assert.equal(api.shoulderRest.lifts, 0);
  assert.equal(api.shoulderRest.count, 1);
  assert.equal(sandbox.shoulderRewardCycle.finishAtMs, finishBefore + d.ms + api.XMAS_WALK_OUT_MS, 'no lift is counted until the dance is over');
  assert.equal(api.xmasStory.lights, 3, 'the finished tree is still there');
  let danced = 0;
  for(let i = 0; i < 400 && api.xmasCurrentStep().cut === 'dance'; i++){ m.tick(200); api.updateXmasStory(); danced += 200; }
  assert.ok(danced >= 31000 && danced <= 32000, 'about 30 seconds: ' + danced);
  assert.equal(api.xmasCurrentStep().cut, 'bye');
  for(let i = 0; i < 40 && api.xmasCurrentStep().cut === 'bye'; i++){ m.tick(200); api.updateXmasStory(); }
  assert.equal(api.xmasCurrentStep().cut, 'again', 'then the second tree starts');
  assert.equal(api.xmasStory.danceCount, 1, 'only one break');
  // without a running wait for the next lift the old order is kept: the break comes after the first lift of the next tree
  const o = loadModule({ timeLeft: 400 });
  o.api.beginXmasStory();
  for(let i = 0; i < o.api.XMAS_TREE_REPS; i++){ o.playScenes(); o.lift(); }
  assert.equal(o.api.xmasCurrentStep().cut, 'done');
  for(let i = 0; i < 400 && o.api.xmasCurrentStep().cut === 'done'; i++){ o.tick(200); o.api.updateXmasStory(); }
  assert.equal(o.api.xmasCurrentStep().cut, 'again');
  assert.equal(o.api.shoulderRest.lifts, 10, 'still owed');
  o.playScenes(); o.lift();
  assert.equal(o.api.xmasCurrentStep().cut, 'dance');
  // Level 5 / 6 never take this path
  assert.match(moduleSrc, /function xmasQueueDanceAfterTree\(\)\{\s*if\(!isShoulderFlexionLevel\(\)\|\|!xmasDanceDue\(\)\) return false;/);
});

test('dance break (the two-minute rule, Level 5 / 6 since v170): after two minutes of play a large character dances in front of the tree for 30 seconds, then the game carries on', () => {
  const m = loadModule({ shoulderLevel: false });
  const { api, sandbox } = m;
  assert.equal(api.XMAS_DANCE_EVERY_MS, 120000);
  assert.equal(api.XMAS_DANCE_MS, 30000);
  api.beginXmasStory();
  m.playScenes();
  // play time adds up while the game runs, not while it is paused
  const p0 = api.xmasStory.playMs;
  m.tick(200); api.updateXmasStory();
  assert.equal(api.xmasStory.playMs, p0 + 200);
  sandbox.state.paused = true;
  m.tick(200); api.updateXmasStory();
  assert.equal(api.xmasStory.playMs, p0 + 200, 'a paused game does not add play time');
  sandbox.state.paused = false;
  m.tick(60000); api.updateXmasStory();
  assert.ok(api.xmasStory.playMs <= p0 + 200 + api.XMAS_AUTO_TICK_MAX_MS, 'a long gap (tab in the background) is not counted');
  m.lift();
  assert.equal(api.xmasCurrentStep().kind, 'rep', 'no break before two minutes');
  assert.equal(api.xmasStory.danceCount, 0);
  // two minutes reached: nothing happens until the patient finishes the next lift
  api.xmasStory.playMs = api.XMAS_DANCE_EVERY_MS;
  m.tick(200); api.updateXmasStory();
  assert.equal(api.xmasCurrentStep().kind, 'rep', 'the lift in progress is never interrupted');
  const scoreBefore = api.xmasStory.repsDone, saidBefore = m.said.length;
  api.startXmasAction();
  assert.ok(api.xmasStory.rewardMs >= api.XMAS_ACTION_MS + api.XMAS_WALK_IN_MS + api.XMAS_DANCE_MS + api.XMAS_WALK_OUT_MS,
    'no lift is counted until the dance is over: ' + api.xmasStory.rewardMs);
  m.tick(api.XMAS_ACTION_MS + 1); api.updateXmasAction();
  assert.equal(api.xmasStory.repsDone, scoreBefore + 1, 'the lift itself is counted as usual');
  const d = api.xmasCurrentStep();
  assert.equal(d.cut, 'dance');
  assert.equal(d.who, 'santa');
  assert.equal(d.ms, api.XMAS_WALK_IN_MS + api.XMAS_DANCE_MS);
  assert.equal(api.xmasStory.playMs, 0, 'the two-minute clock starts again');
  assert.equal(api.xmasStory.danceCount, 1);
  const dv = api.xmasView(d, 5000, null);
  assert.equal(dv.zoom, true, 'the close view stays');
  assert.equal(dv.mascot, true);
  assert.equal(dv.action, 'lights');
  assert.equal(dv.k, 1, 'the view of the one just hung');
  assert.equal(api.xmasWaitingForLift(), false, 'the 15-second clock is not running');
  // the line is spoken once the character has arrived, and only once
  m.run(api.XMAS_WALK_IN_MS - 300);
  assert.equal(m.said.filter(x => x.text === api.XMAS_DANCE_SAY).length, 0);
  m.run(400);
  const line = m.said[m.said.length - 1];
  assert.equal(line.text, '休息一陣，放低隻手。');
  assert.equal(line.kind, 'say');
  // 30 seconds of dancing: play time and the 15-second clock stand still, the song plays bar by bar
  const tonesBefore = m.tones.length, autoBefore = api.xmasStory.autoReps;
  let bars = 0;
  for(let t = 0; t < api.XMAS_DANCE_MS - 600; t += 200){
    m.tick(200); api.updateXmasStory();
    assert.equal(api.xmasCurrentStep().cut, 'dance', 'still dancing at ' + t);
    bars = Math.max(bars, api.xmasStory.danceBar);
  }
  assert.equal(api.xmasStory.playMs, 0, 'the break is not play time');
  assert.equal(api.xmasStory.autoReps, autoBefore, 'nothing is hung by the device during the break');
  assert.equal(api.xmasStory.repsDone, scoreBefore + 1);
  assert.equal(m.said.filter(x => x.text === api.XMAS_DANCE_SAY).length, 1, 'the line is not repeated');
  assert.ok(bars >= 20 && bars <= api.XMAS_DANCE_BAR_ORDER.length, 'the song plays through: ' + bars);
  assert.ok(m.tones.length > tonesBefore + 60, 'notes were played');
  // then it hops out the other side and the same instruction is read again
  m.run(700);
  assert.equal(api.xmasCurrentStep().cut, 'bye');
  assert.equal(api.xmasCurrentStep().who, 'santa');
  m.run(api.XMAS_WALK_OUT_MS);
  const back = api.xmasCurrentStep();
  assert.equal(back.kind, 'rep');
  assert.equal(back.action, 'lights');
  assert.equal(m.said[m.said.length - 1].kind, 'step', 'the instruction is read again after the break');
  assert.ok(m.said.length > saidBefore);
  // one tree is still ten lifts
  let lifts = 2;
  for(let i = 0; i < 40 && lifts < api.XMAS_TREE_REPS; i++){ m.playScenes(); if(api.xmasCurrentStep().kind === 'rep'){ m.lift(); lifts++; } }
  assert.equal(lifts, api.XMAS_TREE_REPS);
  assert.equal(api.xmasStory.rounds, 1, 'the tree is finished after the usual ten lifts');
  assert.equal(api.xmasCurrentStep().cut, 'done');
});

test('dance break (the two-minute rule, Level 5 / 6 since v170): waits for the end-of-stage cheer, takes turns between the four characters and the two sides', () => {
  const m = loadModule({ shoulderLevel: false });
  const { api } = m;
  api.beginXmasStory();
  m.playScenes();
  m.lift(); m.playScenes(); m.lift(); m.playScenes();
  // the third lift ends the lights stage: Santa's cheer comes first, then the break, then the next stage
  api.xmasStory.playMs = api.XMAS_DANCE_EVERY_MS + 5000;
  m.lift();
  const cuts = [];
  for(let i = 0; i < 400; i++){
    const s = api.xmasCurrentStep();
    if(s.kind !== 'scene') break;
    if(cuts[cuts.length - 1] !== s.cut) cuts.push(s.cut);
    m.tick(200); api.updateXmasStory();
  }
  assert.deepEqual(cuts, ['praise', 'bye', 'dance', 'bye', 'intro']);
  assert.equal(api.xmasCurrentStep().action, 'orn');
  // the next ones: snowman from the right, reindeer from the left, elf from the right, then Santa again
  const seen = [];
  for(let n = 0; n < 4; n++){
    api.xmasStory.playMs = api.XMAS_DANCE_EVERY_MS;
    api.xmasQueueDance(api.xmasStory.idx);
    const d = api.xmasStory.steps[api.xmasStory.idx + 1];
    assert.equal(d.cut, 'dance');
    seen.push(d.who + ':' + d.side);
    assert.equal(api.xmasStory.steps[api.xmasStory.idx + 2].cut, 'bye');
    assert.equal(api.xmasStory.steps[api.xmasStory.idx + 2].who, d.who);
    api.xmasStory.steps.splice(api.xmasStory.idx + 1, 2);
  }
  assert.deepEqual(seen, ['snowman:right', 'reindeer:left', 'elf:right', 'santa:left']);
});

test('dance break (the two-minute rule, Level 5 / 6 since v170): not in the last minute, not right before the finished tree, and it carries over to the next tree', () => {
  // less than a minute left: no break
  const a = loadModule({ timeLeft: 59, shoulderLevel: false });
  a.api.beginXmasStory(); a.playScenes();
  a.api.xmasStory.playMs = a.api.XMAS_DANCE_EVERY_MS;
  assert.equal(a.api.xmasDanceDue(), false);
  a.lift();
  assert.equal(a.api.xmasCurrentStep().kind, 'rep');
  assert.equal(a.api.xmasStory.danceCount, 0);
  const b = loadModule({ timeLeft: 60, shoulderLevel: false });
  b.api.beginXmasStory();
  b.api.xmasStory.playMs = b.api.XMAS_DANCE_EVERY_MS;
  assert.equal(b.api.xmasDanceDue(), true);
  // the tenth lift finishes the tree: the celebration is not held up, the break comes on the next tree
  const m = loadModule({ timeLeft: 400, shoulderLevel: false });
  const { api } = m;
  api.beginXmasStory();
  for(let i = 0; i < api.XMAS_TREE_REPS - 1; i++){ m.playScenes(); m.lift(); }
  m.playScenes();
  api.xmasStory.playMs = api.XMAS_DANCE_EVERY_MS;
  m.lift();
  assert.equal(api.xmasCurrentStep().cut, 'done');
  assert.equal(api.xmasStory.danceCount, 0);
  assert.ok(api.xmasStory.playMs >= api.XMAS_DANCE_EVERY_MS, 'still owed');
  for(let i = 0; i < 400 && api.xmasCurrentStep().cut === 'done'; i++){ m.tick(200); api.updateXmasStory(); }
  assert.equal(api.xmasStory.rounds, 1);
  assert.equal(api.xmasCurrentStep().cut, 'again', 'the second tree has started');
  assert.ok(api.xmasStory.playMs >= api.XMAS_DANCE_EVERY_MS, 'play time is carried to the next tree');
  m.playScenes();
  m.lift();
  assert.equal(api.xmasCurrentStep().cut, 'dance');
  assert.equal(api.xmasStory.danceCount, 1);
});

test('dance break (the two-minute rule, Level 5 / 6 since v170): pausing holds the dance; the dance is gentle (about one bounce a second, nothing faster than three a second)', () => {
  const m = loadModule({ shoulderLevel: false });
  const { api, sandbox } = m;
  api.beginXmasStory(); m.playScenes();
  api.xmasStory.playMs = api.XMAS_DANCE_EVERY_MS;
  m.lift();
  assert.equal(api.xmasCurrentStep().cut, 'dance');
  m.run(10200);
  // a pause of two minutes in the middle: the dance is still there afterwards, and no notes were played meanwhile
  sandbox.shoulderRewardCycle.active = true; sandbox.shoulderRewardCycle.finishAtMs = m.now() + 20000;
  sandbox.state.paused = true;
  const tones = m.tones.length, bar = api.xmasStory.danceBar;
  for(let i = 0; i < 600; i++){ m.tick(200); api.updateXmasStory(); }
  assert.equal(api.xmasCurrentStep().cut, 'dance', 'the pause did not use up the dance');
  assert.equal(m.tones.length, tones, 'silent while paused');
  assert.equal(api.xmasStory.danceBar, bar);
  assert.ok(sandbox.shoulderRewardCycle.finishAtMs - m.now() > 19000, 'the wait for the next lift is held as well');
  sandbox.state.paused = false;
  let left = 0;
  for(let i = 0; i < 400 && api.xmasCurrentStep().cut === 'dance'; i++){ m.tick(200); api.updateXmasStory(); left += 200; }
  assert.ok(left > 19000 && left < 23000, 'about 21 seconds of dancing were left: ' + left);
  // the dance itself
  for(const size of SIZES){
    const X = api.xmasGeometry(size.cw, size.ch), label = ' (' + size.name + ')';
    for(const who of api.XMAS_CHARS){
      const half = X.stage.h * api.XMAS_CHAR_ASPECT[who] / 2;
      let bounces = 0, wasUp = false, flips = 0, lastFlip = false, minX = Infinity, maxX = -Infinity, top = 0;
      for(let t = api.XMAS_WALK_IN_MS; t <= api.XMAS_WALK_IN_MS + api.XMAS_DANCE_MS; t += 10){
        const q = api.xmasWalkPose(X, size.cw, who, 'left', 'dance', t, 9000 + t);
        assert.equal(q.phase, 'dance');
        assert.equal(q.bottom, X.stage.bottom);
        assert.ok(q.lift >= 0 && q.lift <= q.h * 0.20, 'feet never below the floor, jumps stay modest' + label);
        assert.ok(q.x - half >= 0 && q.x + half <= size.cw, who + ' stays fully on screen' + label);
        assert.ok(X.stage.bottom - q.lift - q.h >= X.g.hudTop - 1 || q.lift > q.h * 0.08, who + ' stays below the top buttons' + label);
        const up = q.lift > q.h * 0.035;
        if(up && !wasUp) bounces++;
        wasUp = up;
        if(!!q.flip !== lastFlip){ flips++; lastFlip = !!q.flip; }
        minX = Math.min(minX, q.x); maxX = Math.max(maxX, q.x); top = Math.max(top, q.lift);
      }
      const perSecond = bounces / (api.XMAS_DANCE_MS / 1000);
      assert.ok(perSecond >= 0.7 && perSecond <= 3, who + ' bounces ' + perSecond.toFixed(2) + ' times a second' + label);
      assert.ok(flips >= 3 && flips <= 6, 'turns round now and then: ' + flips + label);
      assert.ok(maxX - minX > X.stage.sway * 1.9 && X.stage.sway >= X.stage.w * 0.05, 'steps from side to side' + label);
      assert.ok(Math.abs((minX + maxX) / 2 - X.stage.x) < 2, 'around its spot at the right' + label);
      assert.ok(top > X.stage.h * 0.10, 'a bigger jump now and then' + label);
    }
    // hops in from its own side first
    const start = api.xmasWalkPose(X, size.cw, 'elf', 'right', 'dance', 0, 9000);
    assert.equal(start.phase, 'in');
    assert.ok(start.x - start.w / 2 >= size.cw, 'starts off the right edge' + label);
  }
});

test('dance break: the song is the public-domain chorus, fits inside the 30 seconds, and the words exist in English', () => {
  const { api } = loadModule();
  const bars = api.XMAS_DANCE_BARS;
  for(const ch of api.XMAS_DANCE_BAR_ORDER){
    assert.ok(bars[ch], 'bar ' + ch + ' exists');
    assert.equal(Array.from(bars[ch]).reduce((a, n) => a + n[1], 0), 4, 'bar ' + ch + ' is four beats');
    for(const n of bars[ch]) assert.ok(api.XMAS_DANCE_FREQ[n[0]] > 400 && api.XMAS_DANCE_FREQ[n[0]] < 900, 'a comfortable pitch');
  }
  assert.ok(api.XMAS_DANCE_BEAT_S >= 0.25, 'an easy tempo');
  assert.ok(api.XMAS_DANCE_MUSIC_AT_MS >= 2000, 'the spoken line comes first');
  assert.ok(api.XMAS_DANCE_MUSIC_AT_MS + api.xmasDanceSongSeconds() * 1000 <= api.XMAS_DANCE_MS, 'the song ends before the character leaves');
  assert.ok(api.xmasDanceSongSeconds() >= 20, 'music for most of the break');
  assert.ok(localization.includes("'休息一陣，放低隻手。':'Take a short rest. Put your hand down.'"));
  assert.ok(localization.includes("'休息一陣，放低隻手':'Rest. Put your hand down'"));
  // no step chips any more: one instruction at a time
  assert.ok(!moduleSrc.includes('drawXmasStageStrip'));
  assert.ok(!moduleSrc.includes('stripY'));
});

test('landscape group picture: the tree in the middle, two large characters on each side, all inside the picture', () => {
  for(const size of SIZES){
    const { api, sandbox } = loadModule();
    sandbox.gameCanvas.clientWidth = size.cw;
    const X = api.xmasGeometry(size.cw, size.ch), label = ' (' + size.name + ')';
    assert.equal(X.group.length, 4);
    if(X.portrait){ assert.ok(X.group.every(p => p.x > X.tree.cx), 'portrait keeps the two rows at the right' + label); continue; }
    const [a, b, c, d] = X.group;
    assert.ok(a.x < b.x && b.x < X.tree.cx && X.tree.cx < c.x && c.x < d.x, 'two on the left, two on the right' + label);
    assert.ok(Math.abs((a.x + d.x) / 2 - X.tree.cx) < 1 && Math.abs((b.x + c.x) / 2 - X.tree.cx) < 1, 'the same on both sides' + label);
    assert.deepEqual([a.from, b.from, c.from, d.from], ['left', 'left', 'right', 'right'], 'each one hops in from its own side');
    X.group.forEach((p, i) => {
      const half = p.h * api.XMAS_CHAR_ASPECT[api.XMAS_CHARS[i]] / 2;
      assert.ok(p.x - half >= 0 && p.x + half <= size.cw, api.XMAS_CHARS[i] + ' is inside the picture' + label);
      assert.equal(p.bottom, X.floorY, 'feet on the floor');
      assert.ok(p.h >= size.ch * 0.33 && p.h <= size.ch * api.XMAS_GROUP_CHAR_H + 0.5, 'large: ' + (p.h / size.ch).toFixed(2) + label);
      assert.ok(p.bottom - p.h - X.bubbleFont * 3.7 >= X.topLimit - 1, 'room for the speech bubble' + label);
      // the middle of the tree (the decorations) stays clear
      const inner = i < 2 ? p.x + half : p.x - half;
      assert.ok(Math.abs(inner - X.tree.cx) >= X.tree.w * 0.24, 'the middle of the tree stays clear' + label);
    });
    assert.equal(X.speakerIndex, 3);
    // the line on the picture starts beside the star, inside the picture
    assert.ok(X.banner.x0 > X.tree.cx && X.banner.x1 <= size.cw && X.banner.x1 - X.banner.x0 >= Math.min(300, size.cw * 0.30) - 1, 'the line sits at the top right' + label);
  }
});

test('landscape: the cheering character is larger and still stands mostly beside the tree', () => {
  for(const size of SIZES){
    const { api, sandbox } = loadModule();
    sandbox.gameCanvas.clientWidth = size.cw;
    const X = api.xmasGeometry(size.cw, size.ch), label = ' (' + size.name + ')';
    if(X.portrait) continue;
    assert.ok(X.stage.h <= size.ch * api.XMAS_STAGE_CHAR_H + 0.5 && X.stage.h >= size.ch * 0.60, (X.stage.h / size.ch).toFixed(2) + label);
    for(const st of api.XMAS_STAGES){
      if(st.key === 'star') continue;
      const cheer = api.xmasCameraTarget(X, size.cw, size.ch, { zoom: true, action: st.key, k: st.n - 1, mascot: true });
      const covered = Math.max(0, cheer.sx + cheer.treeW / 2 - (X.stage.x - X.stage.w / 2)) / X.stage.w;
      assert.ok(covered <= 0.5, st.key + ': less than half of it is over the tree: ' + covered.toFixed(2) + label);
    }
  }
});

/* ---------------- Level 5: pick up, carry to the tree, open the hand ---------------- */

// A Level 5 game that has reached the first pick-up, with the decoration lying on the table.
function level5(opts){
  const m = loadModule(Object.assign({ level: '5' }, opts || {}));
  const { api, sandbox } = m;
  sandbox.gameCanvas.clientWidth = sandbox.gameCanvas.width;
  api.beginXmasStory();
  m.playScenes();
  // what the engine does when the tree asks for a decoration
  m.put = () => {
    const want = api.xmas5WantedItem(), cw = sandbox.gameCanvas.width, ch = sandbox.gameCanvas.height, home = api.xmas5HomeSpot(cw, ch);
    const item = { type: 'xmas_item', xmasKey: want.key, x: home.x, y: home.y, r: 136, visualR: api.xmas5ItemVisualRadius(cw, ch, 136), held: false, removed: false };
    sandbox.foods.push(item);
    return item;
  };
  // a place on the tree (fx: across, fy: down the tree) → where that is on the screen right now
  m.at = (fx, fy) => {
    const L = api.xmas5Layout(), T = L.X.tree;
    return { x: (T.cx + T.w * fx) * L.cam.z + L.cam.ox, y: (T.top + T.h * fy) * L.cam.z + L.cam.oy };
  };
  // finish the hanging animation and any talking that follows, up to the next pick-up
  m.next = () => {
    m.tick(api.XMAS_ACTION_MS + 1); api.updateXmasAction();
    sandbox.foods.forEach(f => { f.removed = true; });
    m.playScenes();
  };
  // carry the decoration to a point and open the hand there
  m.place = (x, y) => { const item = m.put(); item.held = true; item.x = x; item.y = y; const ok = api.xmas5TryPlace(item); item.held = false; return { ok, item }; };
  return m;
}

test('Level 5: the tree game is one of the Level 5 games and keeps the ordinary grasp engine', () => {
  const m3 = loadModule(), m5 = loadModule({ level: '5' });
  assert.equal(m3.api.isXmas5Game(), false);
  assert.equal(m3.api.isXmasTreeTheme(), true);
  assert.equal(m5.api.isXmas5Game(), true);
  assert.equal(m5.api.isXmasTreeTheme(), false, 'the lifting scene is not switched on in Level 5');
  assert.equal(m5.api.isXmasAnyGame(), true);
  assert.equal(loadModule({ level: '5', otherFlow: true }).api.isXmas5Game(), false, 'the other flow keeps its fixed list');
  assert.equal(loadModule({ level: '6' }).api.isXmasAnyGame(), false);
  // the pick-up and let-go timings of Level 5 are the ones every Level 5 game uses
  assert.match(html, /const PREP_OPEN_MS = research\.active \? 220 : \(publicLevel5 \? 35 : 100\);/);
  assert.match(html, /const GRASP_HOLD_MS = research\.active \? 360 : \(publicLevel5 \? 45 : 120\);/);
  assert.match(html, /const DROP_DWELL_MS = research\.active \? 650 : 220;/);
  assert.match(html, /const CONTACT_GRACE_MS = research\.active \? 450 : \(publicLevel5 \? 900 : 700\);/);
  assert.match(html, /const MAX_HOLD_MS = 30000;/);
  assert.match(html, /numHands: 2,\s*minHandDetectionConfidence: 0\.20,\s*minHandPresenceConfidence: 0\.18,\s*minTrackingConfidence: 0\.18/);
  // as easy to pick up as the fridge game; nothing else on the table
  // same generous pick-up reach as the fridge game; the other games' numbers are left exactly as they were
  assert.match(html, /const xmas5Loose = isXmas5Game\(\);/);
  assert.match(html, /pickupContactRadius\(nearest\.r, xmas5Loose \? 250 : voiceMargin\)/);
  assert.match(html, /pickupContactRadius\(nearest\.r, xmas5Loose \? 210 : pickupMargin\)/);
  assert.match(html, /isFridgeGame\(\) \? 210 : \(isPublicLevel5DimsumLayout\(\) \? 150 : 100\)/);
  assert.ok(!moduleSrc.includes('heldItem=null'), 'the scene block never lets go of the item by itself');
  assert.match(html, /if\(isXmas5Game\(\)\) return 0;\s*\/\/ v149/);
  assert.match(html, /if\(isXmas5Game\(\)\) return xmas5WantedItem\(\) \? 1 : 0;/);
  // the level's own vertical flow and the other Level 5 games are left alone
  assert.match(html, /const xmas5Drop = isXmas5Game\(\) && onPlate\.type === 'xmas_tree';/);
  assert.match(html, /const dwellXmas5Drop = isXmas5Game\(\) && onPlate\.type === 'xmas_tree';/);
});

test('Level 5: one decoration waits on the table, only while a pick-up is wanted', () => {
  const m = loadModule({ level: '5' }), { api, sandbox } = m;
  api.beginXmasStory();
  assert.equal(api.xmasCurrentStep().kind, 'scene');
  assert.equal(api.xmas5WantedItem(), null, 'nothing to pick up while the stage line is read');
  m.playScenes();
  const want = api.xmas5WantedItem();
  assert.deepEqual({ action: want.action, k: want.k, key: want.key }, { action: 'lights', k: 0, key: '0:lights:0' });
  // the table strip: a quarter of a wide screen, a fifth of a tall one; the decoration lies in the middle of it
  for(const size of SIZES){
    const sceneH = api.xmas5SceneH(size.cw, size.ch), home = api.xmas5HomeSpot(size.cw, size.ch), lane = size.ch - sceneH;
    assert.ok(Math.abs(lane / size.ch - (size.ch > size.cw ? api.XMAS5_LANE_TALL : api.XMAS5_LANE_WIDE)) < 0.01, size.name);
    assert.equal(home.x, size.cw / 2);
    assert.ok(home.y > sceneH && home.y < size.ch, size.name);
    assert.ok(api.xmas5ItemVisualRadius(size.cw, size.ch, 136) * 2 <= lane, 'drawn no taller than the table: ' + size.name);
  }
  // the engine is asked for it once, and it is taken away again when the step is over
  api.xmas5Tick(1600, 900);
  assert.equal(sandbox.spawned, 1);
  const item = m.sandbox.foods[m.sandbox.foods.push({ type: 'xmas_item', xmasKey: want.key, x: 800, y: 787, r: 136, held: false, removed: false }) - 1];
  api.xmas5Tick(1600, 900);
  assert.equal(sandbox.spawned, 1, 'only one at a time');
  assert.equal(item.removed, false);
  api.startXmasAction();
  api.xmas5Tick(1600, 900);
  assert.equal(item.removed, true, 'the table is cleared while it is being hung');
  assert.equal(api.xmas5WantedItem(), null);
});

test('Level 5: opening the hand anywhere on the tree hangs it; away from the tree nothing is marked', () => {
  const m = level5(), { api, sandbox } = m;
  const before = JSON.stringify({ idx: api.xmasStory.idx, lights: api.xmasStory.lights, auto: api.xmasStory.autoReps });
  const saidBefore = m.said.length, sceneH = api.xmas5SceneH(1600, 900);
  // still over the table: not on the tree
  let r = m.place(800, sceneH + 110);
  assert.equal(r.ok, false);
  assert.equal(api.xmasStory.anim.phase, 'idle');
  // a real miss needs a long view (the close view fills the screen with tree): the top-left corner of the sky
  api.xmasStory.cam = { key: 'far', from: { z: 1, ox: 0, oy: 0 }, to: { z: 1, ox: 0, oy: 0 }, startedMs: 0, cur: { z: 1, ox: 0, oy: 0 } };
  r = m.place(40, 40);
  assert.equal(r.ok, false, 'far from the tree');
  assert.equal(JSON.stringify({ idx: api.xmasStory.idx, lights: api.xmasStory.lights, auto: api.xmasStory.autoReps }), before, 'nothing changes');
  assert.equal(sandbox.score, 0, 'no points are taken away');
  assert.equal(m.said.length, saidBefore, 'and nothing is said about it');
  // on the tree, off-centre: counts
  const p = m.at(0.12, 0.60);
  r = m.place(p.x, p.y);
  assert.equal(r.ok, true);
  assert.equal(api.xmasStory.anim.phase, 'fly');
  assert.equal(api.xmasStory.anim.auto, false);
  assert.ok(Math.abs(api.xmasStory.anim.from.x - p.x) < 1e-6 && Math.abs(api.xmasStory.anim.from.y - p.y) < 1e-6, 'it flies from where the hand opened');
  // a decoration left over from an earlier step is never accepted
  assert.equal(api.xmas5TryPlace({ type: 'xmas_item', xmasKey: 'old', x: p.x, y: p.y, r: 136 }), false);
  // the "no penalty" branch in both let-go paths
  assert.match(html, /\} else if\(xmas5Drop\)\{\s*\/\/[^\n]*\n\s*xmasStory\.l5\.back = \{ x:heldItem\.x, y:heldItem\.y \};\s*\} else if\(fridgeDrop\)/);
  assert.match(html, /\} else if\(dwellXmas5Drop\)\{\s*\/\/[^\n]*\n\s*xmasStory\.l5\.back = \{ x:heldItem\.x, y:heldItem\.y \};\s*\} else if\(dwellFridgeDrop\)/);
  assert.match(html, /if\(!xmas5Drop\)\{ showLevelUpBanner\(\); dimsumReward\(\); \}/);
});

test('Level 5: the edge of the tree is generous, and every stage has its own easy area', () => {
  const m = level5(), { api } = m;
  api.xmasStory.cam = { key: 'far', from: { z: 1, ox: 0, oy: 0 }, to: { z: 1, ox: 0, oy: 0 }, startedMs: 0, cur: { z: 1, ox: 0, oy: 0 } };
  const L = api.xmas5Layout(), T = L.X.tree, vr = 100;
  const zone = (want, fx, fy) => api.xmas5InZone(L, want, T.cx + T.w * fx, T.top + T.h * fy, vr);
  const orn = { action: 'orn', k: 0 }, gift = { action: 'gift', k: 0 }, big = { action: 'star', k: 1 }, small = { action: 'small', k: 0 };
  assert.equal(zone(orn, 0, 0.5), true);
  const edge = api.xmasTreeEdge(0.6);
  assert.equal(zone(orn, edge + 0.05, 0.6), true, 'a little outside the branches still counts');
  assert.ok(api.XMAS5_ZONE_PAD >= 0.06, 'the extra edge is at least 6% of the screen');
  // presents: the floor under the tree counts too
  assert.equal(zone(gift, 0.95, 1.10), true);
  assert.equal(zone(orn, 0.95, 1.10), false);
  // the big star: a wide column around and above the top
  assert.equal(zone(big, 0.35, -0.30), true);
  assert.equal(zone(big, -0.40, 0.10), true);
  assert.equal(zone(orn, 0.35, -0.30), false);
  // the small tree at the end: anywhere above the table
  assert.equal(api.xmas5InZone(L, small, 30, 30, vr), true);
  // never while it is still over the table
  for(const want of [orn, gift, big, small]) assert.equal(api.xmas5InZone(L, want, T.cx, L.sceneH + vr, vr), false);
});

test('Level 5: an ornament that would cover an earlier one is moved beside it, still on the tree', () => {
  const m = level5(), { api, sandbox } = m;
  // three rings of lights first
  for(let i = 0; i < 3; i++){ const p = m.at(0, 0.6); assert.equal(m.place(p.x, p.y).ok, true); m.next(); }
  assert.equal(api.xmas5WantedItem().action, 'orn');
  const T = api.xmas5Layout().X.tree, gap = T.h * api.XMAS_ORN_H * 0.95;
  const dist = (a, b) => Math.hypot((a.fx - b.fx) * T.w, (a.fy - b.fy) * T.h);
  // first ornament: stays where the hand opened
  let p = m.at(0.02, 0.50);
  assert.equal(m.place(p.x, p.y).ok, true);
  const first = api.xmasStory.ornSpots[0];
  assert.ok(Math.abs(first.fx - 0.02) < 1e-6 && Math.abs(first.fy - 0.50) < 1e-6);
  m.next();
  // second ornament on exactly the same spot: accepted, and shown beside the first
  api.xmasStory.cam = { key: 'far', from: { z: 1, ox: 0, oy: 0 }, to: { z: 1, ox: 0, oy: 0 }, startedMs: 0, cur: { z: 1, ox: 0, oy: 0 } };
  p = m.at(0.02, 0.50);
  assert.equal(m.place(p.x, p.y).ok, true, 'still counts');
  const second = api.xmasStory.ornSpots[1];
  assert.ok(dist(first, second) >= gap - 1e-6, 'not on top of the first');
  assert.ok(dist(first, second) <= gap * 1.6, 'right next to it');
  assert.equal(second.fy, first.fy, 'beside it (left or right) when there is room');
  assert.equal(api.xmas5OrnInside(second.fx, second.fy), true, 'still on the tree');
  m.next();
  // third on the same spot again
  api.xmasStory.cam = { key: 'far', from: { z: 1, ox: 0, oy: 0 }, to: { z: 1, ox: 0, oy: 0 }, startedMs: 0, cur: { z: 1, ox: 0, oy: 0 } };
  p = m.at(0.02, 0.50);
  assert.equal(m.place(p.x, p.y).ok, true);
  const third = api.xmasStory.ornSpots[2];
  assert.ok(dist(first, third) >= gap - 1e-6 && dist(second, third) >= gap - 1e-6);
  assert.equal(api.xmas5OrnInside(third.fx, third.fy), true);
  // a spot outside the branches is pulled onto the tree
  const pulled = api.xmas5SnapOrn(T, 0.48, 0.05);
  assert.equal(api.xmas5OrnInside(pulled.fx, pulled.fy), true);
  assert.equal(sandbox.score, 0, 'the tree itself adds no points; the engine counts each let-go once');
});

test('Level 5: the star stage is a small star on the tree, then the big star to the top', () => {
  const m = level5(), { api } = m;
  const order = [];
  for(let i = 0; i < 10; i++){
    const want = api.xmas5WantedItem();
    order.push(want.action + want.k);
    const p = m.at(0, want.action === 'gift' ? 0.95 : want.action === 'star' && want.k >= 1 ? 0.05 : 0.5);
    assert.equal(m.place(p.x, p.y).ok, true, order[i]);
    if(i === 8){ assert.ok(api.xmasStory.star5, 'the small star stays where it was put'); assert.equal(api.xmas5OrnInside(api.xmasStory.star5.fx, api.xmasStory.star5.fy), true); }
    if(i < 9) m.next();
  }
  assert.deepEqual(order, ['lights0', 'lights1', 'lights2', 'orn0', 'orn1', 'orn2', 'gift0', 'gift1', 'star0', 'star1']);
  m.tick(api.XMAS_ACTION_MS + 1); api.updateXmasAction();
  assert.equal(api.xmasStory.topLit, true, 'the big star is on top and lit');
  assert.equal(api.xmasStory.rounds, 1);
  // the words name what to pick up
  assert.equal(api.xmas5StepSay({ action: 'star', k: 0 }), '攞星星。');
  assert.equal(api.xmas5StepSay({ action: 'star', k: 1 }), '攞大星星。');
});

test('Level 5: 15 seconds without hanging it and the device hangs it — from the table or from the hand', () => {
  const m = level5(), { api, sandbox } = m;
  const item = m.put();
  assert.equal(api.xmasWaitingForLift(), true);
  // lying on the table for 15 s
  for(let t = 0; t < api.XMAS_AUTO_HANG_MS + 200 && api.xmasStory.anim.phase === 'idle'; t += 100){ m.tick(100); api.xmasTickAutoHang(); }
  assert.equal(api.xmasStory.anim.phase, 'fly');
  assert.equal(api.xmasStory.anim.auto, true);
  assert.equal(api.xmasStory.autoReps, 1);
  assert.equal(sandbox.score, 10, 'it counts like any other');
  assert.equal(sandbox.correctCount, 1);
  assert.equal(item.removed, true);
  m.next();
  // picked up after 10 s: the 15 s start again, then it is taken from the hand
  const second = m.put();
  for(let t = 0; t < 10000; t += 100){ m.tick(100); api.xmasTickAutoHang(); api.xmas5Tick(1600, 900); }
  assert.ok(api.xmasStory.waitMs >= 9000);
  second.held = true; sandbox.heldItem = second;
  api.xmas5Tick(1600, 900);
  assert.equal(api.xmasStory.waitMs, 0, 'picking it up starts the 15 s again');
  for(let t = 0; t < 14000; t += 100){ m.tick(100); api.xmasTickAutoHang(); api.xmas5Tick(1600, 900); }
  assert.equal(api.xmasStory.anim.phase, 'idle', 'not yet');
  for(let t = 0; t < 1500 && api.xmasStory.anim.phase === 'idle'; t += 100){ m.tick(100); api.xmasTickAutoHang(); }
  assert.equal(api.xmasStory.anim.phase, 'fly');
  assert.equal(sandbox.heldItem, null, 'the hand is emptied the ordinary way');
  assert.equal(second.held, false);
  assert.ok(sandbox.voice.includes('drop') && sandbox.holdEnds === 1);
  assert.equal(api.xmasStory.autoReps, 2);
  assert.ok(api.XMAS_AUTO_HANG_MS < 30000, 'well before the long-hold safety pause');
  assert.match(api.xmasSummaryText(), /自動掛好：2 次。/);
});

test('Level 5: one instruction at a time on the banner', () => {
  const m = level5(), { api } = m;
  const step = api.xmasCurrentStep();
  const item = m.put();
  assert.equal(api.xmas5BannerText(step, 0, false), '攞燈飾');
  item.held = true;
  assert.equal(api.xmas5BannerText(step, 0, false), '掛燈飾', 'still over the table');
  const p = m.at(0, 0.6); item.x = p.x; item.y = p.y;
  assert.equal(api.xmas5OverTree(item), true);
  assert.equal(api.xmas5BannerText(step, 0, false), '打開隻手，掛燈飾');
  assert.equal(api.xmas5BannerText({ action: 'star' }, 1, false), '打開隻手，掛大星星');
  assert.equal(api.xmas5BannerText(step, 0, true), '掛好喇！');
  assert.equal(api.xmas5BannerText({ action: 'gift' }, 0, true), '放好喇！');
  const en = level5({ english: true });
  en.put();
  assert.equal(en.api.xmas5BannerText(en.api.xmasCurrentStep(), 0, false), 'Pick up the lights');
  { const enItem = en.api.xmas5LiveItem(); enItem.held = true; const q = en.at(0, 0.6); enItem.x = q.x; enItem.y = q.y;
    assert.equal(en.api.xmas5BannerText(en.api.xmasCurrentStep(), 0, false), 'Open your hand to hang the lights'); }
  for(const zh of ['握拳拿起飾物，放上聖誕樹，張開手便掛好', '揸拳頭，攞燈飾', '打開隻手，掛燈飾',
    '攞燈飾。', '攞飾物。', '攞禮物。', '攞星星。', '攞大星星。', '掛燈飾', '掛飾物', '掛禮物', '掛星星', '掛大星星', '打開隻手', '揸拳頭', '掛好喇！', '放好喇！']){
    assert.ok(localization.includes("'" + zh + "':"), 'English for ' + zh);
  }
  assert.match(html, /goal:'握拳拿起飾物，放上聖誕樹，張開手便掛好'/);
  assert.match(html, /if\(theme === 'xmastree'\) return \['揸拳頭，攞燈飾', '打開隻手，掛燈飾'\];/);
  // v150：Level 5 都係「攞…」→「掛…」，每款飾物一樣；到咗棵樹先出「打開隻手」
  const names = { lights: ['燈飾'], orn: ['飾物'], gift: ['禮物'], star: ['星星', '大星星'], small: ['星星'] };
  item.held = false;
  for(const [action, list] of Object.entries(names)) list.forEach((zh, k) => {
    item.held = false; assert.equal(api.xmas5BannerText({ action }, k, false), '攞' + zh);
    item.held = true; item.x = -9999; assert.equal(api.xmas5BannerText({ action }, k, false), '掛' + zh);
    assert.equal(api.xmas5StepSay({ action, k }), '攞' + zh + '。');
  });
  assert.doesNotMatch(html, /擺上細聖誕樹|擺上聖誕樹'\)|揸拳頭，攞起'\+nm/);
});

test('Level 5: the table slides away for the picture at the end', () => {
  const m = level5(), { api } = m;
  assert.equal(api.xmas5LaneK(), 1);
  assert.equal(api.xmas5SceneH(1600, 900), 675);
  m.sandbox.timeLeft = 0;
  assert.equal(api.xmasTimeUp(), true, 'time up always ends with the lights and the picture');
  assert.ok(api.xmasFinaleActive());
  assert.equal(api.xmas5WantedItem(), null, 'nothing left to pick up');
  api.xmas5LaneK();
  m.tick(api.XMAS5_LANE_AWAY_MS + 50);
  assert.equal(api.xmas5LaneK(), 0);
  assert.equal(api.xmas5SceneH(1600, 900), 900, 'the tree has the whole screen');
  assert.ok(api.XMAS5_LANE_AWAY_MS >= 500 && api.XMAS5_LANE_AWAY_MS <= 1000, 'a calm slide, not a jump');
});

test('the result page of the tree game never shows a percentage', () => {
  assert.match(html, /if\(isXmasAnyGame\(\)\)\{\s*const xAuto=Math\.max\(0,Math\.min\(correctCount,xmasStory\.autoReps\|\|0\)\);/);
  assert.match(html, /resultCorrectLabel'\)\.textContent = resultEnglish \? 'Items hung' : '掛好件數';/);
  assert.match(html, /resultGrabsLabel'\)\.textContent = resultEnglish \? 'By yourself' : '自行掛好';/);
  assert.match(html, /resultAccuracyLabel'\)\.textContent = resultEnglish \? 'Hung for you' : '自動掛好';/);
  assert.match(html, /getElementById\('resGrabs'\)\.textContent = correctCount-xAuto;\s*document\.getElementById\('resAccuracy'\)\.textContent = xAuto;/);
});
