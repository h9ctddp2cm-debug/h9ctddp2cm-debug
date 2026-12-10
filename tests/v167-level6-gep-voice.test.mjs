import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// v167 — the therapist (9 December): every Level 6 game is to use the recorded voice that
// says 「夾住」 the everyday way (gep6) when the hand reaches a piece.
//   - Before: only the chopsticks game used the recorded clip. Flowers, cards, mahjong and the
//     clothes peg said 「捏住」 with the device voice, which did not sound right.
//   - Now: those games say 「夾住」 too, so the same recorded clip is played.
//   - Kept: chopsticks still take turns 「夾住」/「夾實」; the clothes peg still says 「揸實」
//     every third time; the Christmas tree still has only its two lines; English is as before.
//   - Only the spoken word changed. Words on screen, detection, scores and timers are the same.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const loc = readFileSync(path.join(root, 'localization.js'), 'utf8');
const sw = readFileSync(path.join(root, 'service-worker.js'), 'utf8');
const manifest = readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');

function functionSource(name){
  const start = html.indexOf('\nfunction ' + name + '(');
  assert.ok(start >= 0, 'function ' + name + ' exists');
  const end = html.indexOf('\n}\n', start);
  return html.slice(start + 1, end + 2);
}
function line(pattern){
  const m = html.match(pattern);
  assert.ok(m, String(pattern));
  return m[0];
}

// The real cue functions, with the game state supplied by the test.
function game(state, opts = {}){
  const said = [];
  const sandbox = { Math, Number, String, Set, said, clock: { t: 0 }, state,
    window: { YCHLanguage: { isEnglish: () => !!opts.english } },
    auto: opts.auto !== false, strict: !!opts.strict };
  vm.createContext(sandbox);
  vm.runInContext(
    line(/const PLAIN_VERB_PINCH_HOLD = [^\n]*\n/) + line(/const PLAIN_VERB_PINCH_HOLD_SPOKEN = [^\n]*\n/)
    + line(/const PLAIN_VERB_CHOPSTICK_HOLD = [^\n]*\n/) + line(/const PLAIN_VERB_CHOPSTICK_HOLD_TURNS = [^\n]*\n/)
    + line(/const PLAIN_VERB_PEG_HOLD_SOMETIMES = [^\n]*\n/)
    + 'const PUBLIC_PATIENT_VOICE_COOLDOWN_MS = 2800;\n'
    + "const publicPatientVoiceGuide = { cycle:0, spoken:new Set(), lastSpokenAt:-Infinity, lastPhrase:'', holdTurn:0, pegTurn:0 };\n"
    + "function isLevel6(){ return state.level === '67'; }\n"
    + "function isLevel6Chopsticks(){ return isLevel6() && state.level6Task === 'chopsticks'; }\n"
    + "function isLevel6Peg(){ return isLevel6() && state.level6Task === 'peg'; }\n"
    + "function isXmas6Game(){ return isLevel6() && state.level6Task === 'xmastree'; }\n"
    + 'function isXmas5Game(){ return false; }\nfunction xmas6HangSay(){ return ""; }\n'
    + 'function level6AutoPlaceEnabled(){ return auto; }\nfunction level6Strict(){ return strict; }\n'
    + 'function laundryAutoHangEnabled(){ return auto; }\nfunction isLaundryPegStoryGame(){ return false; }\n'
    + 'function nowMs(){ return clock.t; }\n'
    + 'function speakCantonese(text, opts){ said.push(text); }\n'
    + functionSource('publicPatientVoicePhrase') + '\n'
    + functionSource('publicVoiceInEnglish') + '\n'
    + functionSource('publicPatientVoiceSay')
    + '\nthis.say = publicPatientVoiceSay; this.guide = publicPatientVoiceGuide;', sandbox);
  return { said, guide: sandbox.guide,
    say: (phase, id, silent) => { sandbox.clock.t += 3000; return sandbox.say(phase, id, silent); } };
}
const reach = (g, n) => { const out = []; for(let i = 0; i < n; i++) out.push(g.say('contact', 'piece' + i)); return out; };

test('v167 release markers', () => {
  assert.match(sw, /^const CACHE_VERSION = "fthue-rehab-v168-20261210-level6-relax-release";/);
  assert.ok(html.includes('const LEVEL_APP_BUILD = "v168-20261210-level6-relax-release";'));
  assert.match(manifest, /index\.html\?build=v168-20261210-level6-relax-release/);
  assert.match(html, /perf v168 {2}/);
});

test('flowers, cards and mahjong now say 「夾住」 when the hand reaches a piece', () => {
  for(const task of ['flowers', 'cards', 'mahjong']){
    const g = game({ level: '67', level6Task: task });
    assert.deepEqual(reach(g, 5), ['夾住', '夾住', '夾住', '夾住', '夾住'], task);
    assert.deepEqual(g.said, ['夾住', '夾住', '夾住', '夾住', '夾住'], task + ': one short cue each time');
    assert.equal(g.said.includes('捏住'), false);
  }
});

test('clothes peg says 「夾住」, and 「揸實」 every third time as before', () => {
  const g = game({ level: '67', level6Task: 'peg' });
  assert.deepEqual(reach(g, 7), ['夾住', '夾住', '揸實', '夾住', '夾住', '揸實', '夾住']);
  assert.equal(g.said.includes('捏住'), false);
});

test('chopsticks are as before: 「夾住」 and 「夾實」 take turns', () => {
  const g = game({ level: '67', level6Task: 'chopsticks' });
  assert.deepEqual(reach(g, 4), ['夾住', '夾實', '夾住', '夾實']);
});

test('what is said is a line that has a recorded clip (gep6)', () => {
  const clips = line(/const CUE_VOICE_LINES = [^\n]*\n/);
  assert.ok(clips.includes("'夾住':'audio/cue/gep6_zyu6.mp3'"));
  assert.ok(clips.includes("'夾實':'audio/cue/gep6_sat6.mp3'"));
  assert.ok(html.includes("const PLAIN_VERB_PINCH_HOLD_SPOKEN = '夾住';"));
  for(const task of ['flowers', 'cards', 'mahjong', 'peg', 'chopsticks']){
    const g = game({ level: '67', level6Task: task });
    for(const said of reach(g, 6)){
      if(said === '揸實') continue;   // the clothes peg's own line, read by the device voice as before
      assert.ok(clips.includes("'" + said + "':'audio/cue/"), task + ' ' + said);
    }
  }
});

test('other levels and the Christmas tree are untouched', () => {
  assert.deepEqual(reach(game({ level: '5' }), 3), ['揸拳頭', '揸拳頭', '揸拳頭']);
  const tree = game({ level: '67', level6Task: 'xmastree' });
  assert.deepEqual(reach(tree, 3), ['', '', '']);
  assert.deepEqual(tree.said, []);
  // the other cues of a Level 6 game are the same as before
  const g = game({ level: '67', level6Task: 'flowers' });
  assert.equal(g.say('target', 'a'), '等一等');
  assert.equal(g.say('reopen', 'a'), '打開隻手');
});

test('English is as before: the fingers and the peg are not told about chopsticks', () => {
  const g = game({ level: '67', level6Task: 'flowers' }, { english: true });
  assert.deepEqual(reach(g, 3), ['捏住', '捏住', '捏住']);
  assert.ok(loc.includes("'捏住':'Pinch it',"));
  const peg = game({ level: '67', level6Task: 'peg' }, { english: true });
  assert.deepEqual(reach(peg, 3), ['捏住', '捏住', '揸實']);
});

test('only the spoken word changed', () => {
  // a cue worked out without being said keeps the old word, so nothing else that reads it changes
  const g = game({ level: '67', level6Task: 'flowers' });
  assert.equal(g.say('contact', 'a', true), '捏住');
  assert.deepEqual(g.said, []);
  // words on screen and the detection numbers are the same lines as before
  assert.ok(html.includes("const PLAIN_VERB_PINCH_HOLD = '捏住';"));
  assert.ok(html.includes('isLevel6Chopsticks() ? PLAIN_VERB_CHOPSTICK_HOLD : PLAIN_VERB_PINCH_HOLD'));
  assert.ok(html.includes("const PLAIN_VERB_PEG_HOLD_SOMETIMES = '揸實', PLAIN_VERB_PEG_HOLD_EVERY = 3;"));
  for(const fixed of ['PUBLIC_PEG_ENTER_RATIO = 0.25', 'PUBLIC_PEG_RELEASE_RATIO = 0.35', 'LEVEL6_AUTO_PLACE_MS = 400', 'LAUNDRY_AUTO_HANG_MS = 400']){
    assert.ok(html.replace(/\s+/g, ' ').includes(fixed), fixed);
  }
});
