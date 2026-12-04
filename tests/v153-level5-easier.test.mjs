// v153 — therapist request (4 Dec): make every Level 5 game easier to play.
//  A. Wider pick-up and put-down areas.
//  B. The hand picture shows what the hand is doing in the game (ready / holding),
//     so it does not keep switching between a fist and an open hand.
//  C. While the camera cannot see the hand the picture stays, still "ready"
//     (or "holding"), and a hand that was ready can pick up straight away.
// Nothing here makes a movement harder than before.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pageUrl = pathToFileURL(path.join(root, 'index.html')).href;
const html = readFileSync(path.join(root, 'index.html'), 'utf8');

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
    console.warn('playwright unavailable; v153 Level 5 browser tests skipped:', error.message);
  }
});
after(async () => { if (browser) await browser.close(); });

const LAPTOP = { width: 1413, height: 653 };

async function openGame(opts, viewport = LAPTOP){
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
  await page.evaluate(async (o) => {
    const qa = window.__qa;
    qa.startGame(Object.assign({ duration: 900, affectedSide: 'right' }, o));
    await new Promise(r => setTimeout(r, 500));
    window.requestAnimationFrame = () => 0;
    window.__step = (x, y, fist, n) => { for (let i = 0; i < n; i++) { qa.setHandAt(x, y, fist, !fist); window.advanceTime(33, 1); } };
    window.__lost = n => { for (let i = 0; i < n; i++) { qa.clearHand(); window.advanceTime(33, 1); } };
    window.__easy = () => qa.level6ToolState().level5Easy;
    // a direction from the item in which no other item is nearer
    window.__clearDir = (it, items, R) => {
      const c = document.getElementById('gameCanvas'); let dir = null, best = -1;
      for (let a = 0; a < 16; a++) {
        const ux = Math.cos(a * Math.PI / 8), uy = Math.sin(a * Math.PI / 8), x = it.x + ux * R, y = it.y + uy * R;
        if (x < 10 || x > c.width - 10 || y < 10 || y > c.height - 10) continue;
        let gap = Infinity;
        for (const o of items) { if (o.label === it.label && o.x === it.x) continue; gap = Math.min(gap, Math.hypot(o.x - x, o.y - y) - R); }
        if (gap > best) { best = gap; dir = { ux, uy }; }
      }
      return dir;
    };
  }, opts);
  return { context, page, errors };
}

test('the wider areas exist only for this flow at Level 5 and leave every timing and threshold alone', () => {
  assert.match(html, /\nconst LEVEL5_EASY_REACH_K = 0\.09;\n/);
  assert.match(functionSource('level5EasyReach'),
    /return level5ReadyAlwaysEnabled\(\) \? Math\.round\(Math\.min\(gameCanvas\.width, gameCanvas\.height\) \* LEVEL5_EASY_REACH_K\) : 0;/);
  assert.match(functionSource('level5ReadyAlwaysEnabled'), /return !research\.active && state\.level === '5' && isGraspStyleMode\(\);/);
  // every use only adds to an area
  for (const line of html.split('\n').filter(l => l.includes('level5EasyReach()') && !l.includes('function ') && !l.includes('ease:') && !l.includes('reach:'))) {
    assert.ok(/\+ level5EasyReach\(\)|,\s*level5EasyReach\(\)\)|const ease = level5EasyReach\(\)/.test(line), 'only widens: ' + line.trim().slice(0, 120));
  }
  // timings and movement thresholds are the ones from before
  assert.match(html, /\nconst LEVEL5_RESTING_FIST_MS = 300;\n/);
  assert.match(html, /\nconst LEVEL5_RESTING_FIST_SLOW_MS = 900;\n/);
  assert.match(html, /\nconst LEVEL5_RESTING_FIST_REACH = 30;/);
  assert.match(html, /\nconst GRASP_HOLD_MS = 480;\n/);
  assert.match(html, /numHands:\s*2/);
  // the sorting games only look for the right target in the wider area
  assert.match(functionSource('level5EasyNearestTarget'), /if\(t\.type !== item\.targetType\) continue;/);
});

test('the hand picture follows the game (ready / holding), not every change of the hand shape', () => {
  const uses = html.split('const fistShown = level5SteadyPicture() ? level5Holding() : isGrasping;').length - 1;
  assert.equal(uses, 2, 'both hand pictures use the steady rule');
  assert.match(functionSource('level5SteadyPicture'), /return level5ReadyAlwaysEnabled\(\) && isPatientVisualCueMode\(\);/);
  assert.match(functionSource('level5Holding'), /return !!\(picker\.heldId \|\| carrier\.heldId \|\| heldItem\);/);
  assert.match(functionSource('level5DrawLastSeenHand'), /if\(!level5SteadyPicture\(\)\) return;/);
  assert.match(html, /level5KeepReady\(picker\); level5KeepReady\(carrier\);/);
});

test('dim sum plates: an item can be picked up from further away and put down just beside its plate', { timeout: 120000 }, async (t) => {
  if (!browser) return t.skip('playwright unavailable');
  const { context, page, errors } = await openGame({ level: '5', theme: 'dimsum' });
  try {
    const out = await page.evaluate(() => {
      const qa = window.__qa, c = document.getElementById('gameCanvas'), cw = c.width, ch = c.height;
      const st = qa.state(), ease = window.__easy().reach, it = st.items[0];
      const before = it.r + 30 + 150 + 34;   // the reach before this change
      const dir = window.__clearDir(it, st.items, before + ease * 0.6);
      const o = { ease, shorter: Math.min(cw, ch), items: st.items.length, dir: !!dir };
      // just past the new reach: nothing is picked up
      let d = before + ease + 25, x = it.x + dir.ux * d, y = it.y + dir.uy * d;
      if (x > 5 && x < cw - 5 && y > 5 && y < ch - 5) { window.__step(x, y, false, 14); window.__step(x, y, true, 14); o.farHeld = qa.state().held; }
      // inside the added part of the area: picked up
      d = before + ease * 0.6; x = it.x + dir.ux * d; y = it.y + dir.uy * d;
      window.__step(x, y, false, 14); window.__step(x, y, true, 14);
      o.nearHeld = qa.state().held; o.label = it.label;
      // put down beside the right plate (below it), further than the item's own edge reaches
      const tg = st.targets.find(g => g.type === it.type);
      const px = tg.x, py = tg.y + tg.h / 2 + it.r + ease * 0.6;
      o.putInside = py < ch - 5;
      const wrong0 = qa.state().wrongCount, ok0 = qa.state().correctCount;
      window.__step(px, py, true, 10); window.__step(px, py, false, 24);
      const s2 = qa.state();
      o.scored = s2.correctCount - ok0; o.wrong = s2.wrongCount - wrong0; o.heldAfter = s2.held;
      return o;
    });
    assert.deepEqual(errors, []);
    assert.equal(out.ease, Math.round(out.shorter * 0.09));
    assert.ok(out.dir, 'a free direction exists');
    assert.ok(!out.farHeld, 'beyond the wider area nothing is picked up');
    assert.equal(out.nearHeld, out.label, 'picked up inside the added area');
    if (out.putInside) {
      assert.equal(out.scored, 1, 'beside the right plate counts');
      assert.equal(out.wrong, 0);
      assert.equal(out.heldAfter, null);
    }
  } finally { await context.close(); }
});

test('dim sum plates: changing hand shape does not switch the picture; an unseen hand keeps its place and stays ready', { timeout: 120000 }, async (t) => {
  if (!browser) return t.skip('playwright unavailable');
  const { context, page, errors } = await openGame({ level: '5', theme: 'dimsum' });
  try {
    const out = await page.evaluate(() => {
      const qa = window.__qa, st = qa.state(), it = st.items[0], o = {};
      // not holding: fist and open hand alternate -> the picture stays "ready" (open hand)
      const seen = new Set();
      const far = window.__clearDir(it, st.items, it.r + 60), fx = it.x + far.ux * (it.r + 60), fy = it.y + far.uy * (it.r + 60);
      for (let i = 0; i < 12; i++) { window.__step(fx, fy, i % 2 === 0, 2); seen.add(window.__easy().fistShown); }
      o.picturesWhileNotHolding = [...seen]; o.heldWhileAlternating = qa.state().held;
      // open on the item (ready), then the camera loses the hand for 2 s
      window.__step(it.x, it.y, false, 16);
      o.armedBefore = window.__easy().basicArmed;
      window.__lost(60);
      const e = window.__easy();
      o.unseen = { detected: qa.state().handDetected, lastSeen: e.lastSeen, armed: e.basicArmed, fistShown: e.fistShown };
      o.item = { x: it.x, y: it.y };
      // seen again as a fist on the item: picked up straight away
      let frames = 0; for (; frames < 30; frames++) { window.__step(it.x, it.y, true, 1); if (qa.state().held) break; }
      o.framesToPick = frames + 1; o.held = qa.state().held; o.label = it.label;
      // holding, then unseen again: still holding, picture = fist
      window.__lost(60);
      const e2 = window.__easy();
      o.unseenHolding = { held: qa.state().held, fistShown: e2.fistShown, holding: e2.holding };
      return o;
    });
    assert.deepEqual(errors, []);
    assert.deepEqual(out.picturesWhileNotHolding, [false], 'open-hand picture only');
    assert.equal(out.heldWhileAlternating, null);
    assert.equal(out.armedBefore, true);
    assert.equal(out.unseen.detected, false);
    assert.equal(out.unseen.armed, true, 'ready is kept while the hand is not seen');
    assert.equal(out.unseen.fistShown, false, 'ready picture while the hand is not seen');
    assert.ok(Math.abs(out.unseen.lastSeen.x - out.item.x) < 2 && Math.abs(out.unseen.lastSeen.y - out.item.y) < 2, 'picture stays where the hand was');
    assert.equal(out.held, out.label);
    assert.ok(out.framesToPick <= 20, 'picked up within about half a second: ' + out.framesToPick);
    assert.deepEqual(out.unseenHolding, { held: out.label, fistShown: true, holding: true });
  } finally { await context.close(); }
});

test('dim sum plates: a fist that never opens picks up by resting on the item; a quick pass does not', { timeout: 120000 }, async (t) => {
  if (!browser) return t.skip('playwright unavailable');
  const { context, page, errors } = await openGame({ level: '5', theme: 'dimsum' });
  try {
    const out = await page.evaluate(() => {
      const qa = window.__qa, c = document.getElementById('gameCanvas'), st = qa.state(), it = st.items[0], o = {};
      // quick pass: 3 frames on the item with a closed fist, then away
      window.__step(it.x - 20, 30, true, 6);
      window.__step(it.x, it.y, true, 3);
      window.__step(c.width * 0.5, 30, true, 6);
      o.afterPass = qa.state().held;
      // a closed fist resting on the item
      let frames = 0; for (; frames < 90; frames++) { window.__step(it.x, it.y, true, 1); if (qa.state().held) break; }
      o.restFrames = frames + 1; o.held = qa.state().held; o.label = it.label;
      return o;
    });
    assert.deepEqual(errors, []);
    assert.equal(out.afterPass, null, 'a quick pass does not pick up');
    assert.equal(out.held, out.label, 'a resting fist picks up');
    assert.ok(out.restFrames >= 9 && out.restFrames <= 60, 'after a short rest: ' + out.restFrames);
  } finally { await context.close(); }
  // an open hand resting on the item never picks it up
  const second = await openGame({ level: '5', theme: 'dimsum' });
  try {
    const held = await second.page.evaluate(() => { const qa = window.__qa, it = qa.state().items[0]; window.__step(it.x, it.y, false, 90); return qa.state().held; });
    assert.deepEqual(second.errors, []);
    assert.equal(held, null, 'an open hand does not pick up');
  } finally { await second.context.close(); }
});

test('playing cards (picker) and flowers (carrier): ready is kept while unseen; Level 6 and Level 3 get no wider area', { timeout: 180000 }, async (t) => {
  if (!browser) return t.skip('playwright unavailable');
  for (const theme of ['cards', 'flowers']) {
    const { context, page, errors } = await openGame({ level: '5', theme });
    try {
      const out = await page.evaluate((theme) => {
        const qa = window.__qa, c = document.getElementById('gameCanvas');
        const p = theme === 'flowers' ? qa.flowers.state().palette[3] : null;
        return { theme, hasPoint: !!p, p, reach: window.__easy().reach, steady: window.__easy().steady, shorter: Math.min(c.width, c.height) };
      }, theme);
      assert.deepEqual(errors, []);
      assert.equal(out.reach, Math.round(out.shorter * 0.09), theme + ' has the wider area');
      assert.equal(out.steady, true);
      if (out.hasPoint) {
        const r = await page.evaluate((p) => {
          const qa = window.__qa, o = {};
          window.__step(p.x, p.y, false, 20);
          o.armed = qa.level6ToolState().carrier.armed || !!qa.level6ToolState().level5Ready.ring;
          window.__lost(60);
          o.armedUnseen = qa.level6ToolState().carrier.armed;
          o.pic = window.__easy().fistShown; o.last = window.__easy().lastSeen;
          let frames = 0; for (; frames < 30; frames++) { window.__step(p.x, p.y, true, 1); if (qa.level6ToolState().carrier.heldId) break; }
          o.frames = frames + 1; o.held = !!qa.level6ToolState().carrier.heldId;
          return o;
        }, out.p);
        assert.equal(r.armedUnseen, true, 'flowers: ready kept while unseen');
        assert.equal(r.pic, false);
        assert.ok(Math.abs(r.last.x - out.p.x) < 2 && Math.abs(r.last.y - out.p.y) < 2);
        assert.equal(r.held, true);
        assert.ok(r.frames <= 20, 'flowers: picked up straight away: ' + r.frames);
      }
    } finally { await context.close(); }
  }
  for (const opts of [{ level: '67', level6Task: 'chopsticks' }, { level: '3', theme: 'supermarket' }]) {
    const { context, page, errors } = await openGame(opts);
    try {
      const e = await page.evaluate(() => window.__easy());
      assert.deepEqual(errors, []);
      assert.equal(e.reach, 0, 'no wider area at Level ' + opts.level);
      assert.equal(e.steady, false);
    } finally { await context.close(); }
  }
});
