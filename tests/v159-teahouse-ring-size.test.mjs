import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';

// v159 — two requests from the therapist:
//   1. Tea house (Level 5 and Level 6): the dashed put-down circle is to be as big as the one in
//      the laundry game. It used to be a flat oval (same width, a quarter less tall); it is now a
//      full circle of the laundry size. Its top still sits under the chin, so no face is covered.
//      The bigger circle can reach over the basket on the turntable: every point inside the drawn
//      circle still really puts down once the hand has come into the circle from outside (a basket
//      picked up already inside the circle has to be moved about a basket away first, so that picking
//      up and putting down on the same spot still does not count).
//      Nothing is harder than before: the pick-up circle and every timing are untouched.
//   2. The chopsticks cue takes turns: 「夾住」, then 「夾實」, then 「夾住」 … one short cue at a
//      time. 「夾實」 has its own small clip (gep6 sat6, computer-made voice), like 「夾住」.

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
    console.warn('playwright unavailable; v159 browser tests skipped:', error.message);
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
  await page.waitForTimeout(300);
  return { context, page, errors };
}

const VIEWPORTS = {
  laptop: { width: 1413, height: 653 },
  ipadLandscape: { width: 1180, height: 820 },
  ipadPortrait: { width: 820, height: 1180 },
};

async function startTea(page, level){
  await page.evaluate(async (level) => {
    const qa = window.__qa;
    qa.startGame(level === '5'
      ? { level: '5', theme: 'dimsum', dimsumServe: true, duration: 900, affectedSide: 'right' }
      : { level: '67', level6Task: 'chopsticks', dimsumServe: true, duration: 900, affectedSide: 'right' });
    await new Promise(r => setTimeout(r, 700));
    window.requestAnimationFrame = () => 0;
    window.__h = (x, y, fist, n) => { for (let i = 0; i < n; i++) { qa.setHandAt(x, y, fist, !fist); window.advanceTime(33, 1); } return qa.teaServe.state(); };
    window.__wait = () => { const c = document.getElementById('gameCanvas'); let s = qa.teaServe.state();
      for (let i = 0; i < 400 && s.phase !== 'play'; i++) s = window.__h(c.width * 0.5, c.height * 0.45, false, 1); return s; };
  }, level);
}

test('v159 release markers', () => {
  assert.ok(sw.includes('const CACHE_VERSION = "fthue-rehab-v168-20261210-level6-relax-release";'));
  assert.ok(html.includes('const LEVEL_APP_BUILD = "v168-20261210-level6-relax-release";'));
  assert.ok(manifest.includes('"start_url": "./index.html?build=v168-20261210-level6-relax-release"'));
  assert.ok(html.includes('perf v168'));
});

/* ---------------- the put-down circle ---------------- */

test('the put-down circle is a full circle; the pick-up circle and the timings are untouched', () => {
  const geo = functionSource('teaServeGeometry');
  assert.ok(geo.includes('g.ringR=Math.max(Math.min(slotW*0.62,fh*0.56),Math.min(cw,ch)*0.18); g.ringTop=fh*0.202;'));
  assert.ok(!/ringRx|ringRy|ringDy/.test(html), 'the oval sizes are gone');
  const ring = functionSource('teaServeRing');
  assert.ok(ring.includes('y:m.edge-g.ringTop+R*1.10, rx:R, ry:R'), 'same radius both ways, top fixed under the chin');
  // nothing about picking up changed
  assert.ok(html.includes('const TEA_SERVE_PICK_K = 1.3;'));
  assert.ok(geo.includes('pr:L.r*TEA_SERVE_PICK_K'));
  assert.ok(geo.includes('const lowMax=land?ch*0.895:Math.min(g.sceneBottom-g.pad*0.3,ch*0.795);'), 'the dim sum to pick up stays where it was');
  const update = functionSource('teaServeUpdate');
  assert.equal((update.match(/picker\.poll\(/g) || []).length, 2, 'still the shared picker, as it is');
  for (const token of ['DWELL_MS', 'GRASP_HOLD_MS', 'PREP_OPEN_MS', 'DROP_DWELL_MS', 'isStill(']) assert.ok(!update.includes(token), 'no timing of its own: ' + token);
  // inside the drawn circle counts once the hand came in from outside
  assert.ok(update.includes('T.pickInRing=teaServeInRing(G,w.member)||pointInsideZone(cursorX,cursorY,teaServeZone(G,w.member)); T.pickAt={ x:cursorX, y:cursorY };'));
  assert.ok(update.includes('Math.hypot(cursorX-T.pickAt.x,cursorY-T.pickAt.y)>=G.r*0.95)) T.pickInRing=false;'), 'picked up inside the circle: moving it about a basket away is enough');
  assert.ok(update.includes('picker.heldId&&(T.pickInRing||(teaServeOverTray(G,w)&&!teaServeInRing(G,w.member)))?TEA_SERVE_NO_ZONE:teaServeZone(G,w.member)'));
  assert.ok(functionSource('teaServeInRing').includes('Math.hypot(cursorX-q.x,cursorY-q.y)<=q.rx'));
});

for (const [tag, viewport] of [['laptop', VIEWPORTS.laptop], ['iPad landscape', VIEWPORTS.ipadLandscape], ['iPad portrait', VIEWPORTS.ipadPortrait]]) {
  test('same size as the laundry circle (' + tag + '), Level 5 and Level 6', { timeout: 240000 }, async (t) => {
    if (!browser) return t.skip('playwright unavailable');
    // the laundry circles on this screen
    const a = await openPage(viewport);
    const laundry = await a.page.evaluate(async () => {
      const qa = window.__qa;
      qa.startGame({ level: '5', theme: 'laundry', laundry5Story: true, duration: 900, affectedSide: 'right' });
      await new Promise(r => setTimeout(r, 700));
      window.requestAnimationFrame = () => 0;
      let pts = qa.laundryPeg.points();
      for (let i = 0; i < 400 && !(pts && pts.dst); i++) { qa.setHandAt(40, 40, false, true); window.advanceTime(33, 1); pts = qa.laundryPeg.points(); }
      return { src: pts.src.r, dst: pts.dst.r, story: qa.laundryPeg.state().story5 };
    });
    await a.context.close();
    assert.deepEqual(a.errors, []);
    assert.equal(laundry.story, true);
    for (const level of ['5', '67']) {
      const { context, page, errors } = await openPage(viewport);
      await startTea(page, level);
      const r = await page.evaluate(() => {
        const qa = window.__qa, o = qa.teaServe.order(), L = qa.teaServe.layout();
        return { o, L, ch: document.getElementById('gameCanvas').height };
      });
      await context.close();
      assert.deepEqual(errors, []);
      const { o, L } = r;
      assert.equal(o.rings.length, 4);
      for (let i = 0; i < 4; i++) {
        const q = o.rings[i], who = L.members[i];
        assert.equal(q.rx, q.ry, 'a full circle');
        assert.ok(Math.abs(q.rx - laundry.dst) <= laundry.dst * 0.06, 'as big as the laundry put-down circle: ' + Math.round(q.rx) + ' / ' + Math.round(laundry.dst));
        assert.ok(q.y - q.ry * 1.10 >= who.top + who.h * 0.58, 'does not cover the face');
        assert.ok(q.x - q.rx * 1.10 >= 0 && q.x + q.rx * 1.10 <= L.sw + 1, 'inside the scene');
        assert.ok(q.y + q.ry * 1.10 <= r.ch, 'inside the screen');
        assert.ok(Math.abs(q.x - who.x) <= q.rx * 0.5, 'in front of the one it is for');
      }
      // the pick-up circle is the one from before, and it is not smaller than the laundry pick-up circle
      assert.ok(Math.abs(o.pr - o.r * 1.3) < 0.5);
      assert.ok(o.pr >= laundry.src - 0.5, 'pick-up circle ' + Math.round(o.pr) + ' / laundry ' + Math.round(laundry.src));
    }
  });
}

for (const [tag, viewport] of [['laptop', VIEWPORTS.laptop], ['iPad portrait', VIEWPORTS.ipadPortrait]]) {
  test('every point inside the drawn circle puts down, also where it reaches over the basket (' + tag + ')', { timeout: 240000 }, async (t) => {
    if (!browser) return t.skip('playwright unavailable');
    for (const level of ['5', '67']) {
      const { context, page, errors } = await openPage(viewport);
      await startTea(page, level);
      const r = await page.evaluate((level) => {
        const qa = window.__qa, grasp = level === '5', out = {};
        const pick = (x, y) => { window.__h(x, y, false, 14); return window.__h(x, y, grasp, grasp ? 14 : 70).carrying; };
        const put = (x, y) => { const n0 = qa.teaServe.state().placed; window.__h(x, y, grasp, 6);
          let s = qa.teaServe.state(); for (let i = 0; i < 140 && s.placed === n0; i++) s = window.__h(x, y, false, 1); return s.placed - n0; };
        // first order (the one on the left): the middle of the circle, as before
        let o = qa.teaServe.order(); out.m0 = o.member;
        out.first = { picked: pick(o.x, o.y), placed: put(o.ring.x, o.ring.y) };
        window.__wait();
        // second order: one of the two in the middle — the circle reaches over the basket
        o = qa.teaServe.order(); out.m1 = o.member;
        const d = Math.hypot(o.ring.x - o.x, o.ring.y - o.y), ux = (o.ring.x - o.x) / d, uy = (o.ring.y - o.y) / d;
        const near = d - o.ring.rx, far = o.r * 0.95;          // along the line: the circle starts at `near`, the basket ends at `far`
        out.overlap = far - near;
        const t = (Math.max(0, near) + far) / 2, lens = { x: o.x + ux * t, y: o.y + uy * t };
        out.lensInRing = Math.hypot(lens.x - o.ring.x, lens.y - o.ring.y) < o.ring.rx;
        out.lensOnBasket = Math.hypot(lens.x - o.x, lens.y - o.y) < o.r * 0.95;
        // a) picked up inside the circle and never moved: not a delivery (no pick-up-and-put-down on the spot)
        out.a = { picked: pick(lens.x, lens.y) };
        const n0 = qa.teaServe.state().placed; let s = window.__h(lens.x, lens.y, false, 150);
        out.a.placedMore = s.placed - n0;
        // b) Level 5: the hand opened, so the basket went back — pick it up outside the circle and bring it into
        //    the circle where it lies over the basket: delivered.
        //    Level 6 (chopsticks keep holding): move it away once, then the same spot in the circle counts.
        const outside = { x: o.x - ux * o.r * 0.5, y: o.y - uy * o.r * 0.5 }, away = { x: o.x - ux * o.r * 1.25, y: o.y - uy * o.r * 1.25 };
        out.outsideInRing = Math.hypot(outside.x - o.ring.x, outside.y - o.ring.y) < o.ring.rx;
        out.stillHeld = qa.teaServe.state().carrying;
        if (out.stillHeld) { window.__h(away.x, away.y, false, 6); out.b = { picked: qa.teaServe.state().carrying, placed: put(lens.x, lens.y) }; }
        else out.b = { picked: pick(outside.x, outside.y), placed: put(lens.x, lens.y) };
        out.end = qa.teaServe.state(); out.wrongCount = qa.state().wrongCount;
        return out;
      }, level);
      await context.close();
      assert.deepEqual(errors, []);
      assert.equal(r.m0, 0); assert.equal(r.m1, 1);
      assert.deepEqual(r.first, { picked: true, placed: 1 });
      assert.ok(r.overlap > 8, 'the circle reaches over the basket (' + Math.round(r.overlap) + ' px)');
      assert.equal(r.lensInRing, true); assert.equal(r.lensOnBasket, true); assert.equal(r.outsideInRing, false);
      assert.equal(r.a.picked, true);
      assert.equal(r.stillHeld, level === '67', 'Level 5: an opened hand lets the basket go back; chopsticks keep holding');
      assert.equal(r.a.placedMore, 0, 'picked up and left on the same spot is not a delivery');
      assert.equal(r.b.picked, true);
      assert.equal(r.b.placed, 1, 'brought into the circle: put down, also over the basket');
      assert.equal(r.wrongCount, 0, 'nothing is ever marked wrong');
      assert.equal(r.end.placed, 2);
    }
  });
}

/* ---------------- 「夾住」 / 「夾實」 take turns ---------------- */

function voiceGuide(phraseFor){
  const said = [];
  const sandbox = { Math, Number, String, Set, said, clock: { t: 0 }, phraseFor };
  vm.createContext(sandbox);
  vm.runInContext(
    "const PLAIN_VERB_CHOPSTICK_HOLD = '夾住', PLAIN_VERB_PINCH_HOLD = '捏住', PLAIN_VERB_PINCH_HOLD_SPOKEN = '夾住';\nfunction publicVoiceInEnglish(){ return false; }\n"
    + "const PLAIN_VERB_PEG_HOLD_SOMETIMES = '揸實', PLAIN_VERB_PEG_HOLD_EVERY = 3;\nfunction isLevel6Peg(){ return false; }\n"
    + html.match(/const PLAIN_VERB_CHOPSTICK_HOLD_TURNS = [^\n]*\n/)[0]
    + 'const PUBLIC_PATIENT_VOICE_COOLDOWN_MS = 2800;\n'
    + "const publicPatientVoiceGuide = { cycle:0, spoken:new Set(), lastSpokenAt:-Infinity, lastPhrase:'', holdTurn:0, pegTurn:0 };\n"
    + 'function nowMs(){ return clock.t; }\nfunction publicPatientVoicePhrase(phase){ return phraseFor(phase); }\n'
    + 'function speakCantonese(text, opts){ said.push(text); }\n'
    + functionSource('publicPatientVoiceSay')
    + '\nthis.say = publicPatientVoiceSay; this.guide = publicPatientVoiceGuide;', sandbox);
  return { said, say: (phase, id, silent) => { sandbox.clock.t += 3000; return sandbox.say(phase, id, silent); }, guide: sandbox.guide, sandbox };
}

test('the chopsticks cue takes turns: 「夾住」, 「夾實」, 「夾住」 … one short cue each time', () => {
  assert.ok(html.includes("const PLAIN_VERB_CHOPSTICK_HOLD_TURNS = ['夾住','夾實'];"));
  const v = voiceGuide(phase => phase === 'contact' ? '夾住' : '等一等');
  const out = [v.say('contact', 'a'), v.say('contact', 'b'), v.say('contact', 'c'), v.say('contact', 'd')];
  assert.deepEqual(out, ['夾住', '夾實', '夾住', '夾實']);
  assert.deepEqual(v.said, ['夾住', '夾實', '夾住', '夾實'], 'one cue at a time, never both together');
  // the same piece is not told twice, and that does not use up a turn
  assert.equal(v.say('contact', 'd'), '');
  assert.equal(v.say('contact', 'e'), '夾住');
  // a cue that is not said aloud does not use up a turn either
  assert.equal(v.say('contact', 'f', true), '夾住');
  assert.equal(v.say('contact', 'g'), '夾實');
  // other cues are as before
  assert.equal(v.say('target', 'g'), '等一等');
  assert.equal(v.guide.lastPhrase, '等一等');
});

test('fingers do not take turns (the clothes peg: see v160; v167: they hear 「夾住」 too)', () => {
  const v = voiceGuide(() => '捏住');
  assert.deepEqual([v.say('contact', 'a'), v.say('contact', 'b')], ['夾住', '夾住']);
  assert.equal(v.guide.holdTurn, 0);
  assert.ok(html.includes('isLevel6Chopsticks() ? PLAIN_VERB_CHOPSTICK_HOLD : PLAIN_VERB_PINCH_HOLD'));
});

test('「夾實」 has its own short clip, and an English line', () => {
  assert.ok(html.includes("const CUE_VOICE_LINES = { '夾住':'audio/cue/gep6_zyu6.mp3', '夾實':'audio/cue/gep6_sat6.mp3' };"));
  const size = statSync(path.join(root, 'audio', 'cue', 'gep6_sat6.mp3')).size;
  assert.ok(size > 3000 && size < 40000, 'a short clip (' + size + ' bytes)');
  assert.ok(localization.includes("'夾實':'Hold it firmly with the chopsticks',"));
  assert.ok(localization.includes("'夾住':'Hold it with the chopsticks',"));
});
