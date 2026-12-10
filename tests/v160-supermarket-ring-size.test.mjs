import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';

// v160 — two requests from the therapist (8 December):
//   1. Level 5 supermarket: the dashed circles are to be bigger, as big as the laundry ones.
//      They were 45–106 (pick up) and 64–105 (put down) on the department computer; the laundry
//      ones are 104 and 119. Every pick-up circle is now at least the laundry pick-up size and
//      every put-down circle at least the laundry washer size. A circle that was already bigger
//      stays as it was. The area that really picks up / puts down is the drawn circle, so it only
//      gets wider; nothing is harder. Every circle stays whole inside the screen.
//   2. Clothes peg cue: 「揸實」 only once in a while — the cue stays 「捏住」, and every third
//      time it is 「揸實」. One short cue at a time.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pageUrl = pathToFileURL(path.join(root, 'index.html')).href;
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const localization = readFileSync(path.join(root, 'localization.js'), 'utf8');
const sw = readFileSync(path.join(root, 'service-worker.js'), 'utf8');
const manifest = readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');

function functionSource(name){
  const start = html.indexOf('\nfunction ' + name + '(');
  assert.ok(start >= 0, 'function ' + name + ' exists');
  const end = html.indexOf('\n}\n', start);
  return html.slice(start + 1, end + 2);
}

let browser;
before(async () => {
  try {
    const { chromium } = await import('playwright');
    browser = await chromium.launch();
  } catch (error) {
    browser = null;
    console.warn('playwright unavailable; v160 browser tests skipped:', error.message);
  }
});
after(async () => { if (browser) await browser.close(); });

async function openPage(viewport){
  const context = await browser.newContext({ viewport });
  await context.addInitScript(() => {
    try {
      const s = window.speechSynthesis;
      s.speak = u => { setTimeout(() => { try { u.onend && u.onend({}); } catch (e) { /* ignore */ } }, 0); };
      s.cancel = () => {};
    } catch (e) { /* ignore */ }
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(String(error)));
  await page.goto(pageUrl, { waitUntil: 'load' });
  await page.waitForFunction(() => typeof level4MiniGames !== 'undefined' && !!window.__qa, null, { timeout: 15000 });
  await page.waitForTimeout(300);
  return { context, page, errors };
}

test('v160 release markers', () => {
  assert.ok(sw.includes('const CACHE_VERSION = "fthue-rehab-v168-20261210-level6-relax-release";'));
  assert.ok(html.includes('const LEVEL_APP_BUILD = "v168-20261210-level6-relax-release";'));
  assert.ok(manifest.includes('"start_url": "./index.html?build=v168-20261210-level6-relax-release"'));
  assert.ok(html.includes('perf v168'));
});

/* ---------------- 1. supermarket circles ---------------- */

function ringFn(){
  const sandbox = { Math };
  vm.createContext(sandbox);
  vm.runInContext(functionSource('shop5Ring') + '\nthis.ring = shop5Ring;', sandbox);
  return sandbox.ring;
}

test('circle sizes: pick up = laundry pick-up circle, put down = laundry washer circle; never smaller than before', () => {
  const ring = ringFn();
  // department computer 1413×653: laundry 104 and 119
  assert.ok(Math.abs(ring({ x: 700, y: 300, r: 45 }, false, 1413, 653).r - 104.5) < 0.5);
  assert.ok(Math.abs(ring({ x: 700, y: 300, r: 64 }, true, 1413, 653).r - 117.5) < 0.6);
  // tablet portrait 820×1180: laundry 115 and 145
  assert.ok(Math.abs(ring({ x: 400, y: 600, r: 50 }, false, 820, 1180).r - 114.8) < 0.5);
  assert.ok(Math.abs(ring({ x: 400, y: 600, r: 50 }, true, 820, 1180).r - 147.6) < 0.5);
  // a circle that was already bigger stays as it was (the trolley)
  assert.equal(ring({ x: 700, y: 300, r: 133 }, false, 1413, 653).r, 133);
  assert.equal(ring({ x: 700, y: 300, r: 160 }, true, 1413, 653).r, 160);
  // nothing to do when a step has no put-down place
  assert.equal(ring(null, true, 1413, 653), null);
  // the whole circle (with its pulse) stays inside the screen
  for (const [cw, ch] of [[1413, 653], [820, 1180], [1180, 820], [1600, 900], [390, 844]]) {
    for (const q of [{ x: cw - 5, y: ch - 5, r: 30 }, { x: 5, y: 5, r: 30 }, { x: cw * 0.93, y: ch * 0.64, r: 69 }]) {
      for (const put of [false, true]) {
        const o = ring(q, put, cw, ch);
        assert.ok(o.x - o.r * 1.10 >= 0 && o.x + o.r * 1.10 <= cw, 'inside left / right');
        assert.ok(o.y - o.r * 1.10 >= 0 && o.y + o.r * 1.10 <= ch, 'inside top / bottom');
      }
    }
  }
});

test('the drawn circle is the circle that picks up and puts down', () => {
  const scene = functionSource('drawSupermarketScene');
  assert.ok(scene.includes('src=shop5Ring(src,false,cw,ch); dst=shop5Ring(dst,true,cw,ch);'));
  assert.ok(scene.includes('shop5.pts={ idx:shopStory.idx, src, dst };'));
  assert.ok(scene.includes('drawLaundryPegTarget(ctx,{ m:Math.min(cw,ch) },carry5&&dst?dst:src);'));
  const update = functionSource('shop5Update');
  assert.ok(update.includes("picker.poll([{ id, x:pts.src.x, y:pts.src.y, r:pts.src.r, label:'貨品' }], null);"), 'pick-up reach is the drawn circle');
  assert.ok(update.includes('const zone=shop5Zone(pts.dst);'));
  // detection numbers are not touched
  assert.ok(functionSource('shop5Zone').includes('const reach=dst.r+Math.min(gameCanvas.width,gameCanvas.height)*0.06;'));
  assert.ok(html.includes('const SHOP5_REAL_STAY_MS = 500, SHOP5_REAL_ARRIVE_MS = 200;'));
});

const VIEWS = [['department computer', { width: 1413, height: 653 }, 'right'], ['department computer, left side', { width: 1413, height: 653 }, 'left'],
  ['tablet portrait', { width: 820, height: 1180 }, 'right'], ['tablet landscape', { width: 1180, height: 820 }, 'right']];

for (const [tag, viewport, side] of VIEWS) {
  test('supermarket (' + tag + '): every circle is as big as the laundry ones, and its edge really works', { timeout: 240000 }, async (t) => {
    if (!browser) return t.skip('playwright unavailable');
    // the laundry circles on the same screen
    const a = await openPage(viewport);
    const laundry = await a.page.evaluate(async () => {
      const qa = window.__qa, LS = qa.laundryStory;
      qa.startGame({ level: '5', theme: 'laundry', laundry5Story: true, duration: 900, affectedSide: 'right' });
      await new Promise(r => setTimeout(r, 700));
      window.requestAnimationFrame = () => 0;
      for (let i = 0; i < 200; i++) { const s = LS.state(); if (!s.step) break;
        if (s.step.kind === 'scene') { LS.skipScene(); window.advanceTime(33, 1); continue; }
        if (s.step.action === 'load') break; LS.trigger(); LS.finishAnim(); window.advanceTime(33, 1); }
      const p = qa.laundryPeg.points();
      return { pick: p.src.r, put: p.dst.r };
    });
    await a.context.close();
    assert.deepEqual(a.errors, []);
    assert.ok(laundry.pick > 40 && laundry.put > laundry.pick);

    const { context, page, errors } = await openPage(viewport);
    const r = await page.evaluate(async (side) => {
      const qa = window.__qa;
      qa.startGame({ level: '5', theme: 'supermarket', duration: 900, affectedSide: side, shopListSize: 'short' });
      await new Promise(r => setTimeout(r, 900));
      window.requestAnimationFrame = () => 0;
      const c = document.getElementById('gameCanvas');
      const h = (x, y, g, n) => { for (let i = 0; i < n; i++) { qa.setHandAt(x, y, g, !g); window.advanceTime(33, 1); } return qa.shop5.state(); };
      // a point just inside the edge of a circle, on the side that faces the middle of the screen
      const edge = q => { const dx = c.width / 2 - q.x, dy = c.height / 2 - q.y, d = Math.hypot(dx, dy) || 1; return { x: q.x + dx / d * q.r * 0.93, y: q.y + dy / d * q.r * 0.93 }; };
      const out = { rows: [], problems: [], cw: c.width, ch: c.height };
      for (let k = 0; k < 260; k++) {
        const s = qa.shop5.state(), p = qa.shop5.points();
        if (qa.state().screen !== 'game' || s.rounds >= 1) break;
        if (!s.step || s.step.kind !== 'rep' || s.anim !== 'idle' || !p) { h(c.width * 0.5, c.height * 0.3, false, 6); continue; }
        const act = s.step.action;
        out.rows.push({ act, src: p.src, dst: p.dst });
        const e = edge(p.src);
        if (act === 'takebag') { if (h(e.x, e.y, true, 24).placed !== s.placed + 1) out.problems.push(act + ': edge of the circle did not take the bag'); continue; }
        if (act === 'octopus' || act === 'givebag') {
          if (!h(e.x, e.y, act !== 'octopus', 3).carrying) { out.problems.push(act + ': edge of the circle did not take it'); continue; }
          const d = edge(p.dst);
          if (h(d.x, d.y, act === 'octopus', 14).placed !== s.placed + 1) out.problems.push(act + ': edge of the put-down circle did not finish the step');
          continue;
        }
        h(e.x, e.y, false, 14);
        if (!h(e.x, e.y, true, 14).carrying) { out.problems.push(act + ': not picked up at the edge of the circle'); continue; }
        if (!p.dst) { let z; for (let i = 0; i < 80; i++) { z = h(e.x - 30, e.y - 30, false, 1); if (z.anim !== 'idle') break; }
          if (z.placed !== s.placed + 1) out.problems.push(act + ': opening the hand did not finish the step'); continue; }
        const d = edge(p.dst);
        h(d.x, d.y, true, 6);
        let z; for (let i = 0; i < 80; i++) { z = h(d.x, d.y, false, 1); if (z.placed > s.placed) break; }
        if (z.placed !== s.placed + 1) out.problems.push(act + ': not put down at the edge of the circle');
      }
      out.end = qa.shop5.state(); out.wrongCount = qa.state().wrongCount;
      return out;
    }, side);
    await context.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(r.problems, []);
    assert.ok(r.end.rounds >= 1, 'one whole shopping trip finished');
    assert.equal(r.end.backs, 0, 'nothing went back');
    assert.equal(r.wrongCount, 0, 'nothing is ever marked wrong');
    const acts = new Set(r.rows.map(x => x.act));
    for (const need of ['cart', 'take', 'unload', 'octopus', 'givebag', 'takebag', 'shelve']) assert.ok(acts.has(need), 'step ' + need + ' was played');
    for (const row of r.rows) {
      assert.ok(row.src.r >= laundry.pick * 0.99, row.act + ': pick-up circle ' + row.src.r.toFixed(0) + ' against laundry ' + laundry.pick.toFixed(0));
      for (const q of [row.src, row.dst]) {
        if (!q) continue;
        assert.ok(q.x - q.r * 1.10 >= 0 && q.x + q.r * 1.10 <= r.cw && q.y - q.r * 1.10 >= 0 && q.y + q.r * 1.10 <= r.ch, row.act + ': circle inside the screen');
      }
      if (row.dst) assert.ok(row.dst.r >= laundry.put * 0.97, row.act + ': put-down circle ' + row.dst.r.toFixed(0) + ' against laundry ' + laundry.put.toFixed(0));
      assert.ok(row.src.y / r.ch <= 0.82, row.act + ': pick-up point not at the bottom edge');
    }
  });
}

/* ---------------- 2. clothes peg cue: 「揸實」 once in a while ---------------- */

function voiceGuide(phraseFor, peg){
  const said = [];
  const sandbox = { Math, Number, String, Set, said, clock: { t: 0 }, phraseFor, peg };
  vm.createContext(sandbox);
  vm.runInContext(
    "const PLAIN_VERB_CHOPSTICK_HOLD = '夾住', PLAIN_VERB_PINCH_HOLD = '捏住', PLAIN_VERB_PINCH_HOLD_SPOKEN = '夾住';\nfunction publicVoiceInEnglish(){ return false; }\n"
    + html.match(/const PLAIN_VERB_CHOPSTICK_HOLD_TURNS = [^\n]*\n/)[0]
    + html.match(/const PLAIN_VERB_PEG_HOLD_SOMETIMES = [^\n]*\n/)[0]
    + 'const PUBLIC_PATIENT_VOICE_COOLDOWN_MS = 2800;\n'
    + "const publicPatientVoiceGuide = { cycle:0, spoken:new Set(), lastSpokenAt:-Infinity, lastPhrase:'', holdTurn:0, pegTurn:0 };\n"
    + 'function nowMs(){ return clock.t; }\nfunction publicPatientVoicePhrase(phase){ return phraseFor(phase); }\nfunction isLevel6Peg(){ return peg; }\n'
    + 'function speakCantonese(text, opts){ said.push(text); }\n'
    + functionSource('publicPatientVoiceSay')
    + '\nthis.say = publicPatientVoiceSay; this.guide = publicPatientVoiceGuide;', sandbox);
  return { said, say: (phase, id, silent) => { sandbox.clock.t += 3000; return sandbox.say(phase, id, silent); }, guide: sandbox.guide };
}

test('clothes peg: 「揸實」 every third time (v167: the other times it is 「夾住」)', () => {
  assert.ok(html.includes("const PLAIN_VERB_PEG_HOLD_SOMETIMES = '揸實', PLAIN_VERB_PEG_HOLD_EVERY = 3;"));
  const v = voiceGuide(phase => phase === 'contact' ? '捏住' : '等一等', true);
  const out = []; for (const id of 'abcdefg') out.push(v.say('contact', id));
  assert.deepEqual(out, ['夾住', '夾住', '揸實', '夾住', '夾住', '揸實', '夾住']);
  assert.deepEqual(v.said, out, 'one cue at a time');
  // the same piece is not told twice; a cue that is not said aloud does not use up a turn
  assert.equal(v.say('contact', 'g'), '');
  assert.equal(v.say('contact', 'h', true), '捏住');
  assert.equal(v.say('contact', 'i'), '夾住');
  assert.equal(v.say('contact', 'j'), '揸實');
  // other peg cues are as before
  assert.equal(v.say('target', 'j'), '等一等');
});

test('bare fingers never hear 「揸實」 (v167: they hear 「夾住」); the chopsticks turns are untouched', () => {
  const f = voiceGuide(() => '捏住', false);
  const out = []; for (const id of 'abcdef') out.push(f.say('contact', id));
  assert.deepEqual(out, ['夾住', '夾住', '夾住', '夾住', '夾住', '夾住']);
  assert.equal(f.guide.pegTurn, 0);
  const c = voiceGuide(() => '夾住', false);
  assert.deepEqual([c.say('contact', 'a'), c.say('contact', 'b'), c.say('contact', 'c')], ['夾住', '夾實', '夾住']);
  assert.equal(c.guide.pegTurn, 0);
});

test('「揸實」 has an English line; peg calibration words are as in v158', () => {
  assert.ok(localization.includes("'揸實':'Squeeze it firmly',"));
  assert.ok(html.includes("{ noun:'衣夾', open:'放鬆', close:'揸實', openFull:'放鬆' }"));
});
