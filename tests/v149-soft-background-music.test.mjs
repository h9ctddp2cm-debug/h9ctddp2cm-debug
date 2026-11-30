import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// v149 — therapist request: soft background music while the patient decorates the Christmas tree.
// It must stay quiet (well under the bell), get quieter still whenever a spoken instruction is playing,
// and stop for the dance break, the finished-tree tune, pauses, rests and the end of the game.
// Sound only: nothing here touches movement detection or scoring.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');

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
function constBlock(){
  const a = html.indexOf('const XMAS_BG_VOL = '), endMark = 'const xmasBg = {', b = html.indexOf('\n', html.indexOf(endMark));
  assert.ok(a >= 0 && b > a);
  return html.slice(a, b + 1);
}
function fakeAudio(){
  const log = { notes: [], stops: [], levels: [] };
  const actx = {
    currentTime: 10, destination: { name: 'out' },
    createOscillator(){
      const o = { frequency: { setValueAtTime(f, t){ o.f = f; o.t = t; } }, connect(){}, start(t){ log.notes.push({ f: o.f, t }); }, stop(t){ log.stops.push(t); } };
      return o;
    },
    createGain(){
      const g = { gain: { setValueAtTime(){}, exponentialRampToValueAtTime(){}, cancelScheduledValues(){}, setTargetAtTime(v){ if(g.master) log.levels.push(v); } },
        connect(dst){ if(dst === actx.destination) g.master = true; } };
      return g;
    },
  };
  return { actx, log };
}
function load(){
  const { actx, log } = fakeAudio();
  const sandbox = { getAudioCtx: () => actx, speechBusyRank: () => sandbox.speechRank, speechRank: 0, window: {},
    state: { running: true, paused: false }, xmasStory: { active: true, ended: false, finale: null }, recoveryPauseActive: false, restPauseActive: false };
  vm.createContext(sandbox);
  vm.runInContext([constBlock(), ...['xmasBgGain', 'xmasBgLevel', 'xmasBgNote', 'xmasBgStop', 'xmasBgSpeaking', 'xmasBgMusicTick', 'xmasBgWanted', 'xmasBgSongSeconds'].map(fnSource),
    'this.api={ XMAS_BG_VOL, XMAS_BG_DUCK, XMAS_BG_FREQ, XMAS_BG_SONGS, XMAS_BG_GAP_S, xmasBg, xmasBgMusicTick, xmasBgStop, xmasBgWanted, xmasBgSongSeconds };'].join('\n'), sandbox);
  return { api: sandbox.api, actx, log, sandbox };
}
function run(m, seconds, step = 0.03){
  for(let t = 0; t < seconds; t += step){ m.actx.currentTime += step; m.api.xmasBgMusicTick(true); }
}

test('two slow tunes, three beats in every bar, every note known', () => {
  const { api } = load();
  assert.equal(api.XMAS_BG_SONGS.length, 2);
  for(const song of api.XMAS_BG_SONGS){
    assert.ok(song.beat >= 0.45 && song.beat <= 0.65, 'slow, calm tempo');
    assert.ok(song.bars.length >= 12);
    for(const bar of song.bars){
      assert.ok(Math.abs(bar.reduce((a, n) => a + n[1], 0) - 3) < 1e-9, 'three beats per bar');
      for(const n of bar) assert.ok(n[0] === '-' || api.XMAS_BG_FREQ[n[0]] > 0, 'known note ' + n[0]);
    }
    const secs = song.bars.length * 3 * song.beat;
    assert.ok(secs >= 20 && secs <= 40, 'each tune lasts about half a minute');
  }
  assert.ok(Math.abs(api.xmasBgSongSeconds(0) - 23 * 3 * 0.48) < 1e-9);
  assert.ok(api.XMAS_BG_GAP_S >= 2, 'a few quiet seconds between tunes');
  assert.match(html, /樂曲都屬公有領域/);
});

test('soft: far quieter than the bell, and quieter still under the voice', () => {
  const { api } = load();
  const bell = Number(/xmasTone\(actx,f\*2,t0,0\.60,([0-9.]+)\)/.exec(fnSource('playXmasBell'))[1]);
  assert.ok(api.XMAS_BG_VOL <= bell / 4, 'a quarter of the bell or less');
  assert.ok(api.XMAS_BG_DUCK > 0 && api.XMAS_BG_DUCK <= 0.35);
  const m = load();
  run(m, 1);
  assert.equal(m.log.levels.at(-1), 1, 'normal level when nobody is speaking');
  m.sandbox.speechRank = 4; run(m, 0.2);
  assert.equal(m.log.levels.at(-1), m.api.XMAS_BG_DUCK, 'turned down while an instruction is read out');
  m.sandbox.speechRank = 0; m.sandbox.window.speechSynthesis = { speaking: true }; run(m, 0.2);
  assert.equal(m.log.levels.at(-1), m.api.XMAS_BG_DUCK, 'also when the browser says it is still speaking');
  m.sandbox.window.speechSynthesis = { speaking: false }; run(m, 0.2);
  assert.equal(m.log.levels.at(-1), 1, 'back up afterwards');
});

test('plays bar by bar on the audio clock, in order, then moves to the other tune', () => {
  const m = load(), s0 = m.api.XMAS_BG_SONGS[0];
  assert.equal(m.api.xmasBgMusicTick(false), false);
  assert.equal(m.log.notes.length, 0, 'silent until asked');
  const t0 = m.actx.currentTime;
  run(m, 0.1);
  assert.equal(m.log.notes.length, 0, 'a short breath before the first note');
  run(m, 2);
  const first = m.log.notes.filter((_, i) => i % 2 === 0).slice(0, 3);
  assert.deepEqual(first.map(n => n.f), [392.00, 440.00, 392.00], 'opens with the first three notes of the first tune');
  assert.ok(first[0].t >= t0 + 0.4, 'starts a moment after it is switched on');
  assert.ok(Math.abs((first[1].t - first[0].t) - 1.5 * s0.beat) < 1e-6 && Math.abs((first[2].t - first[1].t) - 0.5 * s0.beat) < 1e-6, 'steady beat');
  run(m, m.api.xmasBgSongSeconds(0) + m.api.XMAS_BG_GAP_S + 3);
  assert.equal(m.api.xmasBg.song, 1, 'the second tune follows');
  const all = m.log.notes.filter((_, i) => i % 2 === 0), n0 = s0.bars.flat().filter(n => n[0] !== '-').length;
  assert.ok(all[n0].t - all[n0 - 1].t >= m.api.XMAS_BG_GAP_S, 'with a quiet gap in between');
  assert.equal(all[n0].f, 392.00);
  for(let i = 1; i < all.length; i++) assert.ok(all[i].t > all[i - 1].t, 'notes never pile up');
  run(m, m.api.xmasBgSongSeconds(1) + m.api.XMAS_BG_GAP_S + 3);
  assert.equal(m.api.xmasBg.song, 0, 'then back to the first tune');
});

test('stops at once when it should, and picks up again afterwards', () => {
  const m = load();
  run(m, 3);
  const before = m.log.notes.length;
  assert.ok(before > 0);
  m.api.xmasBgMusicTick(false);
  assert.equal(m.log.levels.at(-1), 0, 'turned right down');
  assert.ok(m.log.stops.some(t => Math.abs(t - (m.actx.currentTime + 0.16)) < 1e-9), 'notes already queued are cut short');
  for(let i = 0; i < 100; i++){ m.actx.currentTime += 0.03; m.api.xmasBgMusicTick(false); }
  assert.equal(m.log.notes.length, before, 'nothing new while it is off');
  run(m, 2);
  assert.ok(m.log.notes.length > before, 'carries on when play resumes');
  assert.equal(m.log.levels.at(-1), 1);
});

test('only while decorating: not in the dance break, the finished-tree tune, a pause, a rest or after the end', () => {
  const m = load(), w = m.api.xmasBgWanted, S = m.sandbox;
  assert.equal(w({ kind: 'rep', action: 'orn' }), true);
  assert.equal(w({ kind: 'scene', cut: 'intro' }), true);
  for(const cut of ['dance', 'bye', 'done']) assert.equal(w({ kind: 'scene', cut }), false, cut);
  assert.equal(w(null), false);
  S.state.paused = true; assert.equal(w({ kind: 'rep' }), false); S.state.paused = false;
  S.state.running = false; assert.equal(w({ kind: 'rep' }), false); S.state.running = true;
  S.recoveryPauseActive = true; assert.equal(w({ kind: 'rep' }), false); S.recoveryPauseActive = false;
  S.restPauseActive = true; assert.equal(w({ kind: 'rep' }), false); S.restPauseActive = false;
  S.xmasStory.finale = { startedMs: 1 }; assert.equal(w({ kind: 'rep' }), false); S.xmasStory.finale = null;
  S.xmasStory.ended = true; assert.equal(w({ kind: 'rep' }), false); S.xmasStory.ended = false;
  S.xmasStory.active = false; assert.equal(w({ kind: 'rep' }), false);

  const update = fnSource('updateXmasStory');
  assert.match(update, /if\(xmasStory\.finale\)\{\s*xmasBgMusicTick\(false\);/, 'silent during the finale');
  assert.match(update, /xmasBgMusicTick\(xmasBgWanted\(s0\)\);/);
  assert.match(fnSource('resetXmasStory'), /^function resetXmasStory\(\)\{\s*xmasBgStop\(\);/);
  assert.match(fnSource('endGame'), /try\{ xmasBgStop\(\); \}catch\(_e\)\{\}/);
  assert.match(fnSource('gameLoop'), /^function gameLoop\(rafNow\)\{\s*if\(xmasBg\.on&&\(!state\.running\|\|state\.paused\)\) xmasBgStop\(\);/, 'a pause, a rest or the stop question silences it straight away');
  assert.match(fnSource('xmasBgNote'), /gn\.connect\(out\)/, 'every note goes through the one volume control');
  assert.doesNotMatch(html.slice(html.indexOf('const XMAS_BG_VOL'), html.indexOf('const xmasBg = {')), /\.mp3|\.ogg|\.wav|new Audio\(/, 'synthesised, no sound files');
});
