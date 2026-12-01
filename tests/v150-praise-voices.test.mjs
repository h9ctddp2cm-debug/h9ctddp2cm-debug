// v150: short praise is spoken by pre-made voice clips — one male, one female, excited, taking turns.
// The device's own voice stays as the fallback (and is used for English and for longer sentences).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const clipDir = path.join(root, 'audio', 'praise');

function block(name){
  const a = html.indexOf('/* ' + name + ':start */'), b = html.indexOf('/* ' + name + ':end */');
  assert.ok(a > 0 && b > a, name + ' block is present');
  return html.slice(a, b);
}
const speakSrc = html.slice(html.indexOf('\nfunction speechFlushWaiting(){'), html.indexOf('\nlet feedbackSpeechTimer'));
assert.ok(speakSrc.includes('function speakCantonese(text, opts){'));

function load(opts){
  const o = opts || {};
  let clock = 1000;
  const spoken = [], sources = [], fetched = [], timers = [];
  const actx = {
    state: o.ctxState || 'running', destination: {},
    decodeAudioData: buf => Promise.resolve({ duration: 1.2, from: buf.url }),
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
    speechSynthesis: {
      cancelled: 0, cancel(){ this.cancelled++; }, getVoices: () => [],
      speak: u => { spoken.push(u); },
    },
    YCHLanguage: { isEnglish: () => !!o.english, text: t => t, translateToEnglish: t => 'EN:' + t },
  };
  sandbox.speechSynthesis = sandbox.window.speechSynthesis;
  vm.createContext(sandbox);
  vm.runInContext(block('v148-speech-core') + '\n' + block('v150-praise-voice') + '\n' + speakSrc
    + '\nthis.api={PRAISE_VOICE_LINES,PRAISE_VOICE_KINDS,PRAISE_VOICE_LOAD_TRIES,PRAISE_SYNTH_PITCH,PRAISE_SYNTH_RATE_ZH,PRAISE_SYNTH_RATE_EN,'
    + 'SPEECH_RATE_ZH,PRAISE_VOICE_SKIP,praiseVoiceHas,praiseVoice,praiseVoiceKey,praiseVoiceFile,praiseVoicePreload,praiseVoiceStop,praiseVoicePlay,speakCantonese,speechBusyRank,'
    + 'get speechNow(){ return speechNow; }};', sandbox);
  const m = { api: sandbox.api, sandbox, spoken, sources, fetched, timers, actx, tick: ms => { clock += ms; } };
  m.settle = async () => { for(let i = 0; i < 8; i++) await Promise.resolve(); };
  m.ready = async () => { m.api.praiseVoicePreload(); await m.settle(); };
  return m;
}

const LINES = ['做得好！', '手勢好準！', '好穩陣！', '夠晒力！', '師傅級喎！', '好嘢！', '好靚呀！', '繼續加油！', '啱晒位！',
  '嘩，越嚟越靚喎！', '好有聖誕氣氛呀！', '好多禮物呀，多謝你！', '聖誕快樂！'];

test('every short praise line has a male and a female clip that ships with the site', () => {
  const { api } = load();
  assert.deepEqual(Array.from(api.PRAISE_VOICE_LINES), LINES);
  assert.deepEqual(Array.from(api.PRAISE_VOICE_KINDS), ['m', 'f'], 'the male voice goes first');
  const files = readdirSync(clipDir).sort();
  assert.equal(files.length, 24);
  assert.deepEqual(JSON.parse(JSON.stringify(api.PRAISE_VOICE_SKIP)), { m: ['夠晒力！', '師傅級喎！'] }, 'the therapist does not want the male voice for these two lines');
  assert.ok(!files.includes('m_03.mp3') && !files.includes('m_04.mp3'));
  LINES.forEach((line, i) => {
    const key = api.praiseVoiceKey(line);
    assert.equal(key, String(i).padStart(2, '0'));
    for(const kind of ['m', 'f']){
      const rel = api.praiseVoiceFile(kind, key);
      if(kind === 'm' && (line === '夠晒力！' || line === '師傅級喎！')){ assert.equal(api.praiseVoiceHas(kind, key), false); continue; }
      assert.equal(api.praiseVoiceHas(kind, key), true);
      assert.equal(rel, 'audio/praise/' + kind + '_' + key + '.mp3');
      const size = statSync(path.join(root, rel)).size;
      assert.ok(size > 2000 && size < 40000, rel + ' is a small clip (' + size + ' bytes)');
      const head = readFileSync(path.join(root, rel)).subarray(0, 3);
      assert.ok(head.toString('latin1') === 'ID3' || (head[0] === 0xFF && (head[1] & 0xE0) === 0xE0), rel + ' is an mp3');
    }
  });
  assert.equal(api.praiseVoiceKey('完成一輪。做得好！'), '', 'longer sentences are not clips');
  assert.equal(api.praiseVoiceKey(''), ''); assert.equal(api.praiseVoiceKey(null), '');
  // the lines the games actually use as short praise are all covered
  const plain = /const ENCOURAGE_PLAIN = \[([^\]]+)\];/.exec(html)[1].split(',').map(t => t.trim().replace(/^'|'$/g, ''));
  assert.equal(plain.length, 6);
  for(const t of plain) assert.ok(LINES.includes(t), t);
  const peekSrc = html.slice(html.indexOf('const XMAS_PEEK_LINES = ['), html.indexOf('const XMAS_PEEK_AUTO_LINE'));
  const peeks = Array.from(peekSrc.matchAll(/zh:'([^']+)'/g)).map(x => x[1]);
  assert.equal(peeks.length, 4);
  for(const t of peeks) assert.ok(LINES.includes(t), t);
  const stageSrc = html.slice(html.indexOf('const XMAS_STAGES = ['), html.indexOf('const XMAS_TREE_REPS'));
  const stagePraise = Array.from(stageSrc.matchAll(/praise:'([^']+)'/g)).map(x => x[1]);
  assert.equal(stagePraise.length, 4);
  for(const t of stagePraise) assert.ok(LINES.includes(t), t);
  // served from the same site only, the same way as the existing cheer clip
  assert.match(block('v150-praise-voice'), /fetch\(praiseVoiceFile\(kind, key\)\)/);
  assert.ok(!/https?:/.test(block('v150-praise-voice')));
});

test('praise takes turns: male, female, male — and the device voice stays quiet', async () => {
  const m = load(), { api } = m;
  await m.ready();
  assert.equal(m.fetched.length, 24);
  assert.ok(!m.fetched.includes('audio/praise/m_03.mp3') && !m.fetched.includes('audio/praise/m_04.mp3'), 'the removed clips are never asked for');
  assert.equal(Object.keys(api.praiseVoice.buffers).length, 24);
  const kinds = [];
  for(const line of ['做得好！', '手勢好準！', '好穩陣！', '好嘢！']){
    assert.equal(api.speakCantonese(line, { priority: 'praise' }), null);
    const p = api.praiseVoice.playing;
    kinds.push(p.kind);
    assert.equal(p.src.started, true);
    assert.equal(p.src.buffer.from, 'audio/praise/' + p.kind + '_' + api.praiseVoiceKey(line) + '.mp3');
    assert.equal(api.speechBusyRank(), 1, 'counts as praise being spoken (the soft music turns down)');
    p.src.onended();
    assert.equal(api.praiseVoice.playing, null);
    assert.equal(api.speechBusyRank(), 0);
  }
  assert.deepEqual(kinds, ['m', 'f', 'm', 'f']);
  assert.equal(m.spoken.length, 0);
});

test('Santa is always the male voice and does not use up a turn', async () => {
  const m = load(), { api } = m;
  await m.ready();
  api.speakCantonese('嘩，越嚟越靚喎！', { priority: 'praise', voice: 'm' });
  assert.equal(api.praiseVoice.playing.kind, 'm');
  api.praiseVoice.playing.src.onended();
  api.speakCantonese('嘩，越嚟越靚喎！', { priority: 'praise', voice: 'm' });
  assert.equal(api.praiseVoice.playing.kind, 'm');
  api.praiseVoice.playing.src.onended();
  api.speakCantonese('好靚呀！', { priority: 'praise' });
  assert.equal(api.praiseVoice.playing.kind, 'm', 'the turns start with the male voice');
  api.praiseVoice.playing.src.onended();
  api.speakCantonese('好嘢！', { priority: 'praise' });
  assert.equal(api.praiseVoice.playing.kind, 'f');
  assert.match(html, /function xmasPraiseOpts\(who\)\{ return who==='santa' \? \{ priority:'praise', voice:'m' \} : \{ priority:'praise' \}; \}/);
  assert.match(html, /speakCantonese\(pk\.zh,xmasPraiseOpts\(pk\.who\)\)/);
  assert.match(html, /speakCantonese\(cur\.say,cur\.cut==='praise'\?xmasPraiseOpts\(XMAS_STAGES\[cur\.stage\]&&XMAS_STAGES\[cur\.stage\]\.who\):undefined\)/);
});

test('an instruction is never held up by praise, and praise never cuts an instruction', async () => {
  const m = load(), { api } = m;
  await m.ready();
  api.speakCantonese('做得好！', { priority: 'praise' });
  const clip = api.praiseVoice.playing.src;
  const u = api.speakCantonese('攞燈飾。');
  assert.ok(u, 'the step line is read by the device voice');
  assert.equal(clip.stopped, true, 'the praise clip stops at once');
  assert.equal(api.praiseVoice.playing, null);
  assert.equal(m.spoken.length, 1);
  assert.equal(api.speechBusyRank(), 4);
  assert.equal(u.pitch, 1.0); assert.equal(u.rate, api.SPEECH_RATE_ZH, 'instructions keep their calm pace');
  // praise while the step line is still being read: not spoken at all, no clip starts, no turn used up
  const before = m.sources.length, turn = api.praiseVoice.turn;
  assert.equal(api.speakCantonese('好嘢！', { priority: 'praise' }), null);
  assert.equal(m.sources.length, before);
  assert.equal(api.praiseVoice.turn, turn);
  assert.equal(m.spoken.length, 1);
});

test('when a clip cannot play, the device voice says it — brighter and a little quicker', async () => {
  // clips not loaded yet
  const cold = load();
  const u1 = cold.api.speakCantonese('做得好！', { priority: 'praise' });
  assert.ok(u1); assert.equal(u1.text, '做得好！');
  assert.equal(u1.pitch, cold.api.PRAISE_SYNTH_PITCH); assert.equal(u1.rate, cold.api.PRAISE_SYNTH_RATE_ZH);
  assert.ok(cold.api.PRAISE_SYNTH_PITCH > 1 && cold.api.PRAISE_SYNTH_RATE_ZH > cold.api.SPEECH_RATE_ZH);
  assert.equal(cold.fetched.length, 24, 'and the clips start loading for next time');
  // sound not unlocked yet
  const locked = load({ ctxState: 'suspended' });
  await locked.ready();
  assert.ok(locked.api.speakCantonese('做得好！', { priority: 'praise' }));
  assert.equal(locked.sources.length, 0);
  // a longer praise sentence
  const m = load(); await m.ready();
  const u2 = m.api.speakCantonese('完成一輪。做得好！', { priority: 'praise' });
  assert.ok(u2); assert.equal(u2.pitch, m.api.PRAISE_SYNTH_PITCH);
  assert.equal(m.sources.length, 0);
  // English
  const en = load({ english: true }); await en.ready();
  const u3 = en.api.speakCantonese('做得好！', { priority: 'praise' });
  assert.ok(u3); assert.equal(u3.text, 'EN:做得好！'); assert.equal(u3.rate, en.api.PRAISE_SYNTH_RATE_EN);
  assert.equal(en.sources.length, 0);
  // only one of the two voices loaded: use the one there is
  const half = load(); await half.ready();
  for(const k of Object.keys(half.api.praiseVoice.buffers)) if(k[0] === 'm') delete half.api.praiseVoice.buffers[k];
  half.api.praiseVoice.tries = half.api.PRAISE_VOICE_LOAD_TRIES;
  assert.equal(half.api.speakCantonese('做得好！', { priority: 'praise' }), null);
  assert.equal(half.api.praiseVoice.playing.src.buffer.from, 'audio/praise/f_00.mp3');
  assert.equal(half.api.praiseVoice.playing.kind, 'f');
});

test('「夠晒力！」and「師傅級喎！」are never the male voice: the female voice says them, and the turns still alternate', async () => {
  const m = load(), { api } = m;
  await m.ready();
  const say = (t, o) => { api.speakCantonese(t, Object.assign({ priority: 'praise' }, o)); const p = api.praiseVoice.playing; const r = p.kind + ':' + p.src.buffer.from; p.src.onended(); return r; };
  // it is the male voice's turn, but this line has no male clip
  assert.equal(say('夠晒力！'), 'f:audio/praise/f_03.mp3');
  assert.equal(say('做得好！'), 'm:audio/praise/m_00.mp3', 'the next praise is the male voice, not the female one twice');
  assert.equal(say('夠晒力！'), 'f:audio/praise/f_03.mp3', 'on the female turn it is simply the female voice');
  assert.equal(say('好嘢！'), 'm:audio/praise/m_05.mp3');
  // even when the male voice is asked for by name
  assert.equal(say('夠晒力！', { voice: 'm' }), 'f:audio/praise/f_03.mp3');
  // the other line without a male clip; the turn is the male voice's (after the female「夠晒力！」two lines up, then「好嘢！」male → female turn; use it up first)
  assert.equal(say('好靚呀！'), 'f:audio/praise/f_06.mp3');
  assert.equal(say('師傅級喎！'), 'f:audio/praise/f_04.mp3', 'male turn, female voice');
  assert.equal(say('繼續加油！'), 'm:audio/praise/m_07.mp3', 'and the male voice is next');
  // the six everyday praises in their usual order (the two female-only lines sit next to each other)
  const plain = ['做得好！', '手勢好準！', '好穩陣！', '夠晒力！', '師傅級喎！', '好嘢！'];
  api.praiseVoice.turn = 0;
  const kinds = [...plain, ...plain].map(t => say(t)[0]);
  assert.deepEqual(kinds.slice(0, 6), ['m', 'f', 'm', 'f', 'f', 'm']);
  assert.deepEqual(kinds.slice(6), ['f', 'm', 'f', 'f', 'f', 'm']);
  plain.forEach((t, i) => { if(t === '夠晒力！' || t === '師傅級喎！'){ assert.equal(kinds[i], 'f'); assert.equal(kinds[i + 6], 'f'); } });
  assert.equal(m.spoken.length, 0, 'the device voice is not needed');
  // the female clip not loaded: the device voice reads it; the male clip is never looked for
  for(const k of Object.keys(api.praiseVoice.buffers)) if(k === 'f_03') delete api.praiseVoice.buffers[k];
  api.praiseVoice.tries = api.PRAISE_VOICE_LOAD_TRIES;
  const u = api.speakCantonese('夠晒力！', { priority: 'praise' });
  assert.ok(u); assert.equal(u.text, '夠晒力！');
});

test('loading: gives up quietly after two failed tries, so nothing keeps retrying', async () => {
  const m = load({ fetchFails: true }), { api } = m;
  api.praiseVoicePreload(); await m.settle();
  assert.equal(m.fetched.length, 24); assert.equal(api.praiseVoice.loading, false);
  api.praiseVoicePreload(); await m.settle();
  assert.equal(m.fetched.length, 48);
  api.praiseVoicePreload(); await m.settle();
  assert.equal(m.fetched.length, 48, 'no third try');
  assert.ok(api.speakCantonese('做得好！', { priority: 'praise' }), 'the device voice carries on');
  // loaded once: nothing is fetched again
  const ok = load(); await ok.ready(); ok.api.praiseVoicePreload(); await ok.settle();
  assert.equal(ok.fetched.length, 24);
  // no sound system at all: no error, device voice
  const none = load({ noAudio: true });
  assert.ok(none.api.speakCantonese('做得好！', { priority: 'praise' }));
});

test('the clip is stopped when the game is left, and loading starts on the calibration page', () => {
  assert.equal((html.match(/try\{ window\.speechSynthesis\.cancel\(\); \}catch\(e\)\{\}\n {2}praiseVoiceStop\(\);\n {2}movementRecordingApi\.clear\(\);/g) || []).length, 2);
  assert.match(html, /try\{ praiseVoicePreload\(\); \}catch\(e\)\{\}/);
  assert.match(html, /praiseVoiceStop\(\);   \/\/ 新一句讀得出，就停咗讀緊嘅讚好人聲/);
  assert.match(html, /speakCantonese\(o\.tts \|\| nextEncourage\(\), \{priority:'praise'\}\);/, 'every game\'s small reward goes through the same path');
});
