import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// v158 — three wording requests from the therapist, no change to any game rule or detection:
//   1. Clothes peg games: the instruction that used to read 「鬆開衣夾」 now reads 「放鬆」.
//   2. The chopsticks cue 「夾住」 is to be read "gep6" (the everyday reading). The device voice
//      cannot be told how to read a word, so this one short cue plays a small local clip
//      (audio/cue/gep6_zyu6.mp3, computer-made voice) and falls back to the device voice
//      when the clip is not ready or the page is in English.
//   3. Home page: Level 3 is renamed 「小試牛刀」.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const localization = readFileSync(path.join(root, 'localization.js'), 'utf8');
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

test('v158 release markers', () => {
  assert.ok(sw.includes('const CACHE_VERSION = "fthue-rehab-v160-20261208-supermarket-ring-size";'));
  assert.ok(html.includes('const LEVEL_APP_BUILD = "v160-20261208-supermarket-ring-size";'));
  assert.ok(manifest.includes('"start_url": "./index.html?build=v160-20261208-supermarket-ring-size"'));
  assert.ok(html.includes('perf v160'));
});

test('no instruction on the page still reads 「鬆開衣夾」', () => {
  const lines = html.split('\n').filter(l => l.includes('鬆開衣夾'));
  for(const line of lines){
    const code = line.replace(/\/\/.*$/, '').replace(/\/\*.*?\*\//g, '');
    // the only place left in code is the lookup key that turns an older label into the short one
    const rest = code.replace("'鬆開衣夾放下':'擺過去，放鬆衣夾'", '');
    assert.ok(!rest.includes('鬆開衣夾'), 'still reads 鬆開衣夾: ' + line.trim().slice(0, 90));
  }
  assert.ok(!localization.includes('鬆開衣夾'), 'the translations no longer carry the old wording');
});

test('peg words: open = 「放鬆」 (no noun after it); Christmas tree keeps 「鬆開」; chopsticks unchanged', () => {
  const words = task => {
    const sandbox = { state: { level6Task: task } };
    vm.createContext(sandbox);
    vm.runInContext(fnSource('level6ToolWords') + '\nthis.out = level6ToolWords();', sandbox);
    return JSON.parse(JSON.stringify(sandbox.out));
  };
  assert.deepEqual(words('peg'), { noun: '衣夾', open: '放鬆', close: '揸實', openFull: '放鬆' });
  assert.equal(words('xmastree').open, '鬆開');
  assert.deepEqual(words('chopsticks'), { noun: '筷子', open: '揸開', close: '合埋' });
  // every place that builds "open + noun" uses the full form first, so the peg never reads 「放鬆衣夾」 by accident
  assert.ok(html.includes("openCheck.textContent = '○ ' + (w.openFull || (w.open + w.noun));"));
  assert.ok(html.includes("if(key === 'prep') return w.openFull || (w.open + w.noun);"));
  assert.ok(html.includes("return w.openFull || (w.open + w.noun + '放下');"));
});

test('peg lines: opening instructions, voice and prompts read 「放鬆」 and have English', () => {
  assert.ok(html.includes("['隻手去着燈嗰度', '捏住衣夾，攞起件衫', '擺到目的地，放鬆']"));
  assert.ok(html.includes("['捏住衣夾，攞起件衫', '舉高，擺去衫架', '放鬆，就掛好']"));
  assert.ok(html.includes("(isLevel6Peg() ? '放鬆' : (isXmas6Game() ? '鬆開' : '打開隻手'))"), 'voice when the hand arrives already pinched');
  assert.ok(html.includes("(laundryPeg.onDst ? '放鬆' : '移到目的地')"));
  assert.ok(html.includes("picker.armed ? '先放鬆' : '捏住衣夾'"));
  assert.ok(html.includes("actionCue:'放鬆 → 捏住衣夾攞起 → 舉高到衣架 → 等一等自動掛上'"));
  for(const [zh, en] of [['先放鬆', 'Relax first'], ['放鬆', 'Relax'], ['擺到目的地，放鬆', 'Carry it to the place and relax'], ['放鬆，就掛好', 'Relax and it hangs up']]){
    assert.ok(localization.includes("'" + zh + "':'" + en + "'"), zh + ' has English');
  }
  // Christmas tree wording is not part of this request
  assert.ok(localization.includes("'鬆開':'Let go'"));
  assert.ok(localization.includes("'鬆開，掛燈飾'"));
});

test('Level 3 on the home page is now 「小試牛刀」; the other three names and the small lines are unchanged', () => {
  const headings = [...html.matchAll(/<h3 class="kungfu">([^<]+)<\/h3>/g)].map(m => m[1]);
  assert.deepEqual(headings, ['小試牛刀', '大鵬展翅', '如來神掌', '登峰造極']);
  assert.ok(!html.includes('旭'+'日初升') && !localization.includes('旭'+'日初升'));
  assert.ok(localization.includes("'小試牛刀':'A First Taste of Skill'"));
  for(const sub of ['初現曙光，神功開竅', '舉高膊頭，生龍活虎', '揮灑自如，大開大合', '終極境界，彈指神通']){
    assert.ok(html.includes(sub), sub + ' is still there');
  }
});

// ---- 「夾住」 read as gep6 -------------------------------------------------

const speakSrc = html.slice(html.indexOf('\nfunction speechFlushWaiting(){'), html.indexOf('\nlet feedbackSpeechTimer'));

function load(opts){
  const o = opts || {};
  let clock = 1000;
  const spoken = [], sources = [], fetched = [], timers = [];
  const actx = {
    state: o.ctxState || 'running', destination: {},
    decodeAudioData: buf => Promise.resolve({ duration: 0.88, from: buf.url }),
    createGain: () => ({ gain: { value: 0 }, connect(){} }),
    createBufferSource: () => {
      const src = { buffer: null, started: false, stopped: false, onended: null, connect(){}, start(){ this.started = true; }, stop(){ this.stopped = true; } };
      sources.push(src);
      return src;
    },
  };
  const sandbox = {
    Math, Number, Object, Array, JSON, String, Promise, Error,
    performance: { now: () => clock },
    setTimeout: (fn, ms) => { timers.push({ fn, ms }); return timers.length; },
    getAudioCtx: () => { if(o.noAudio) throw new Error('no audio'); return actx; },
    fetch: url => {
      fetched.push(url);
      if(o.fetchFails) return Promise.reject(new Error('offline'));
      return Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve({ url }) });
    },
    SpeechSynthesisUtterance: function(text){ this.text = text; },
  };
  sandbox.window = {
    speechSynthesis: { cancelled: 0, cancel(){ this.cancelled++; }, getVoices: () => [], speak: u => { spoken.push(u); } },
    YCHLanguage: { isEnglish: () => !!o.english, text: t => t, translateToEnglish: t => 'EN:' + t },
  };
  sandbox.speechSynthesis = sandbox.window.speechSynthesis;
  vm.createContext(sandbox);
  vm.runInContext(block('v148-speech-core') + '\n' + block('v150-praise-voice') + '\n' + block('v158-cue-voice') + '\n' + speakSrc
    + '\nthis.api={CUE_VOICE_LINES,cueVoice,cueVoiceFile,cueVoicePreload,cueVoicePlay,praiseVoice,praiseVoicePreload,speakCantonese,speechBusyRank,'
    + 'get speechNow(){ return speechNow; }};', sandbox);
  const m = { api: sandbox.api, spoken, sources, fetched, timers, actx, tick: ms => { clock += ms; } };
  m.settle = async () => { for(let i = 0; i < 8; i++) await Promise.resolve(); };
  m.ready = async () => { m.api.cueVoicePreload(); await m.settle(); };
  return m;
}

test('the 「夾住」 clip ships with the site (v159 adds 「夾實」 beside it)', () => {
  const { api } = load();
  assert.deepEqual(JSON.parse(JSON.stringify(api.CUE_VOICE_LINES)), { '夾住': 'audio/cue/gep6_zyu6.mp3', '夾實': 'audio/cue/gep6_sat6.mp3' });
  const dir = path.join(root, 'audio', 'cue');
  assert.deepEqual(readdirSync(dir).sort(), ['gep6_sat6.mp3', 'gep6_zyu6.mp3']);
  const size = statSync(path.join(dir, 'gep6_zyu6.mp3')).size;
  assert.ok(size > 3000 && size < 40000, 'a short clip (' + size + ' bytes)');
  assert.equal(api.cueVoiceFile('夾住'), 'audio/cue/gep6_zyu6.mp3');
  assert.equal(api.cueVoiceFile('夾住。'), 'audio/cue/gep6_zyu6.mp3');
  for(const other of ['捏住', '夾住點心', '保持夾住', '攞住，擺過去。', '', null, 'toString']){
    assert.equal(api.cueVoiceFile(other), '', String(other) + ' is read by the device voice as before');
  }
  // the chopsticks cue is still this exact word, said when the hand reaches a piece
  assert.ok(html.includes("const PLAIN_VERB_CHOPSTICK_HOLD = '夾住';"));
  assert.ok(html.includes('isLevel6Chopsticks() ? PLAIN_VERB_CHOPSTICK_HOLD : PLAIN_VERB_PINCH_HOLD'));
  // loaded together with the praise clips when calibration starts
  assert.match(html, /try\{ praiseVoicePreload\(\); \}catch\(e\)\{\}[^\n]*\n\s*try\{ cueVoicePreload\(\); \}catch\(e\)\{\}/);
});

test('「夾住」 plays the clip; the device voice stays quiet', async () => {
  const m = load();
  await m.ready();
  assert.deepEqual(m.fetched, ['audio/cue/gep6_zyu6.mp3', 'audio/cue/gep6_sat6.mp3']);
  let ended = 0;
  m.api.speakCantonese('夾住', { rate: .80, onend: () => { ended++; } });
  assert.equal(m.spoken.length, 0, 'the device voice is not used');
  assert.equal(m.sources.length, 1);
  assert.ok(m.sources[0].started);
  assert.equal(m.sources[0].buffer.from, 'audio/cue/gep6_zyu6.mp3');
  assert.equal(m.api.praiseVoice.playing.kind, 'cue');
  assert.ok(m.api.speechBusyRank() > 0, 'counts as speech in progress, so praise does not talk over it');
  m.sources[0].onended();
  assert.equal(ended, 1);
  assert.equal(m.api.praiseVoice.playing, null);
  assert.equal(m.api.speechBusyRank(), 0);
});

test('a new instruction stops the clip at once', async () => {
  const m = load();
  await m.ready();
  m.api.speakCantonese('夾住', { rate: .80 });
  m.api.speakCantonese('等一等', { rate: .80 });
  assert.ok(m.sources[0].stopped, 'the clip is cut');
  assert.equal(m.spoken.length, 1);
  assert.equal(m.spoken[0].text, '等一等');
});

test('fallbacks: clip not loaded yet, sound locked, no audio, or English page → device voice as before', async () => {
  const cold = load();
  cold.api.speakCantonese('夾住', { rate: .80 });
  assert.equal(cold.spoken.length, 1, 'read by the device voice this time');
  assert.equal(cold.spoken[0].text, '夾住');
  assert.deepEqual(cold.fetched, ['audio/cue/gep6_zyu6.mp3', 'audio/cue/gep6_sat6.mp3'], 'and the clips are asked for, ready for next time');

  const locked = load({ ctxState: 'suspended' });
  await locked.ready();
  locked.api.speakCantonese('夾住');
  assert.equal(locked.spoken.length, 1);
  assert.equal(locked.sources.length, 0);

  const none = load({ noAudio: true });
  none.api.speakCantonese('夾住');
  assert.equal(none.spoken.length, 1);

  const offline = load({ fetchFails: true });
  await offline.ready(); await offline.ready(); await offline.ready();
  assert.equal(offline.fetched.length, 4, 'gives up after two tries (v159: two clips, so four requests)');
  offline.api.speakCantonese('夾住');
  assert.equal(offline.spoken.length, 1);

  const en = load({ english: true });
  await en.ready();
  en.api.speakCantonese('夾住');
  assert.equal(en.sources.length, 0);
  assert.equal(en.spoken[0].text, 'EN:夾住');
});

test('other lines and praise are untouched by the cue clip', async () => {
  const m = load();
  await m.ready();
  for(const line of ['捏住', '揸拳頭', '夾去隻碟，等一等']){
    m.api.speakCantonese(line, { rate: .80 });
  }
  assert.equal(m.sources.length, 0);
  assert.deepEqual(m.spoken.map(u => u.text), ['捏住', '揸拳頭', '夾去隻碟，等一等']);
  assert.ok(html.includes("if(!praise && !english && typeof cueVoicePlay === 'function' && cueVoicePlay(text, opts, rank)) return null;"));
});
