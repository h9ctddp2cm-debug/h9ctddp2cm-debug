// v153 — therapist request (4 Dec): Level 5 also gets the supermarket game, on the
// Level 3 / 4 supermarket scenes, played the Level 5 way: a fist picks the item
// up, an opened hand puts it down at the lit place. One command at a time.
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
    console.warn('playwright unavailable; v153 supermarket browser tests skipped:', error.message);
  }
});
after(async () => { if (browser) await browser.close(); });

const VIEWPORTS = { laptop: { width: 1413, height: 653 }, tabletPortrait: { width: 820, height: 1180 } };

async function openPage(viewport){
  const context = await browser.newContext({ viewport });
  await context.addInitScript(() => {
    window.__said = [];
    try {
      const s = window.speechSynthesis;
      s.speak = u => { window.__said.push(u.text); setTimeout(() => { try { u.onend && u.onend({}); } catch (e) { /* ignore */ } }, 0); };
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

// plays one whole shopping trip with a simulated hand
async function playRound(page, opts){
  return page.evaluate(async (opts) => {
    const qa = window.__qa;
    qa.startGame(Object.assign({ level: '5', theme: 'supermarket', duration: 900, affectedSide: 'right', shopListSize: 'short' }, opts));
    await new Promise(r => setTimeout(r, 900));
    window.requestAnimationFrame = () => 0;
    const c = document.getElementById('gameCanvas');
    const h = (x, y, g, n) => { for (let i = 0; i < n; i++) { qa.setHandAt(x, y, g, !g); window.advanceTime(33, 1); } return qa.shop5.state(); };
    const lost = n => { for (let i = 0; i < n; i++) { qa.clearHand(); window.advanceTime(33, 1); } return qa.shop5.state(); };
    const out = { first: qa.shop5.state(), steps: [], banners: [], lowest: 0, wrongTried: false, problems: [] };
    for (let k = 0; k < 220; k++) {
      const s = qa.shop5.state(), p = qa.shop5.points();
      if (qa.state().screen !== 'game' || s.rounds >= 1) break;
      if (!s.step || s.step.kind !== 'rep' || s.anim !== 'idle' || !p) { h(c.width * 0.5, c.height * 0.5, false, 6); continue; }
      const act = s.step.action;
      out.lowest = Math.max(out.lowest, p.src.y / s.ch);
      out.banners.push(s.step.banner);
      h(p.src.x, p.src.y, false, 14);
      const b = h(p.src.x, p.src.y, true, 14);
      if (!p.dst) { out.steps.push(act); if (b.placed <= s.placed) out.problems.push(act + ': fist alone did not finish the step'); continue; }
      if (!b.carrying) { out.problems.push(act + ': not picked up'); continue; }
      out.banners.push(b.step.banner);
      if (!out.wrongTried) {
        out.wrongTried = true;
        // a place far from the lit one
        const far = [[0.15, 0.22], [0.85, 0.22], [0.5, 0.2], [0.15, 0.6], [0.85, 0.6]].map(([a, b]) => ({ x: c.width * a, y: c.height * b }))
          .sort((m, n) => Math.hypot(n.x - p.dst.x, n.y - p.dst.y) - Math.hypot(m.x - p.dst.x, m.y - p.dst.y))[0];
        const x = far.x, y = far.y; h(x, y, true, 8);
        const w0 = qa.state().wrongCount, sc0 = qa.shop5.state().score;
        const w = h(x, y, false, 14);
        out.wrong = { backs: w.backs, carrying: w.carrying, wrongAdded: qa.state().wrongCount - w0, scoreChange: w.score - sc0, placed: w.placed - s.placed };
        h(p.src.x, p.src.y, false, 14); h(p.src.x, p.src.y, true, 14);
      }
      for (let i = 1; i <= 5; i++) h(p.src.x + (p.dst.x - p.src.x) * i / 8, p.src.y + (p.dst.y - p.src.y) * i / 8, true, 2);
      const l = lost(20);
      if (!l.carrying) out.problems.push(act + ': item dropped while the hand was not seen');
      const d = h(p.dst.x, p.dst.y, true, 10);
      if (!d.onDst || !d.carrying || d.placed !== s.placed) out.problems.push(act + ': a fist at the lit place must keep holding');
      let e; for (let i = 0; i < 80; i++) { e = h(p.dst.x, p.dst.y, false, 1); if (e.anim !== 'idle') break; }
      if (e.placed !== s.placed + 1) out.problems.push(act + ': opening at the lit place did not put it down');
      h(p.dst.x, p.dst.y, false, 8);
      out.steps.push(act);
    }
    const f = qa.shop5.state();
    out.final = { rounds: f.rounds, placed: f.placed, backs: f.backs, score: f.score, shelved: f.shelved, wrongCount: qa.state().wrongCount, screen: qa.state().screen };
    out.said = window.__said.slice();
    return out;
  }, opts || {});
}

test('Level 5 supermarket is this flow only, comes last in the Level 5 list, and Level 3 / 4 keep their own game', () => {
  assert.ok(html.includes("\nfunction isShop5Game(){ return state.level==='5' && state.theme==='supermarket' && !research.active; }\n"), 'isShop5Game is limited to this flow at Level 5');
  assert.match(functionSource('themeAvailableForLevel'),
    /if\(themeId === 'supermarket'\) return level === '3' \|\| level === '4' \|\| \(level === '5' && !research\.active\);/);
  assert.ok(html.includes("const order5 = list5.filter(id=>id!=='supermarket').concat(list5.filter(id=>id==='supermarket'));"), 'supermarket goes last at Level 5');
  assert.ok(html.includes("if(theme === 'supermarket' && state.level === '5' && !research.active) return true;"), 'runs its own module');
  // picking up and putting down use the shared Level 5 picker — no timings or hand rules of its own
  const body = functionSource('shop5Update');
  assert.match(body, /picker\.poll\(/);
  assert.doesNotMatch(body, /PREP_OPEN_MS|GRASP_HOLD_MS|DROP_DWELL_MS|landmarks|handScale/);
});

test('settings: Level 5 lists the supermarket last with the shopping-list length; default Level 5 game is unchanged', { timeout: 120000 }, async (t) => {
  if (!browser) return t.skip('playwright unavailable');
  const { context, page, errors } = await openPage(VIEWPORTS.laptop);
  try {
    const out = await page.evaluate(async () => {
      const qa = window.__qa, wait = ms => new Promise(r => setTimeout(r, ms));
      const cards = () => [...document.querySelectorAll('[data-theme]')].filter(el => el.offsetParent !== null).map(el => el.dataset.theme);
      const o = {};
      qa.selectLevel('5'); await wait(250);
      o.level5 = cards(); o.default5 = qa.state().theme;
      qa.selectActivity('supermarket'); await wait(250);
      o.theme = qa.state().theme; o.size = qa.state().shopListSize;
      const bar = document.querySelector('[data-shop-list-bar]');
      o.sizeShown = !!(bar && bar.offsetParent !== null);
      o.sizeText = bar ? bar.textContent : '';
      qa.selectLevel('3'); await wait(250); o.level3 = cards().includes('supermarket');
      qa.selectLevel('67'); await wait(250); o.level6 = cards().includes('supermarket');
      return o;
    });
    assert.deepEqual(errors, []);
    assert.ok(out.level5.includes('supermarket'), 'Level 5 shows the supermarket: ' + out.level5.join(','));
    assert.equal(out.level5[out.level5.length - 1], 'supermarket', 'last in the list');
    assert.notEqual(out.default5, 'supermarket');
    assert.equal(out.theme, 'supermarket');
    assert.equal(out.sizeShown, true, 'shopping-list length can be chosen');
    assert.match(out.sizeText, /次攞放/);
    assert.doesNotMatch(out.sizeText, /抬手/);
    assert.equal(out.level3, true);
    assert.equal(out.level6, false);
  } finally { await context.close(); }
});

for (const [name, vp, side] of [['laptop, right side', VIEWPORTS.laptop, 'right'], ['tablet portrait, left side', VIEWPORTS.tabletPortrait, 'left']]) {
  test(`one whole shopping trip with fist-to-pick and open-to-place (${name})`, { timeout: 240000 }, async (t) => {
    if (!browser) return t.skip('playwright unavailable');
    const { context, page, errors } = await openPage(vp);
    try {
      const out = await playRound(page, { affectedSide: side });
      assert.deepEqual(errors, []);
      assert.equal(out.first.on, true);
      assert.equal(out.first.adv, 'shop5');
      assert.equal(out.first.flip, side === 'left');
      assert.equal(out.first.ease, Math.round(Math.min(out.first.cw, out.first.ch) * 0.09));
      assert.deepEqual(out.problems, []);
      assert.equal(out.final.rounds, 1, 'one whole trip finished');
      assert.equal(out.final.placed, out.steps.length);
      assert.ok(out.steps.includes('cart') && out.steps.includes('take') && out.steps.includes('unload')
        && out.steps.includes('octopus') && out.steps.includes('givebag') && out.steps.includes('takebag') && out.steps.includes('shelve'), out.steps.join(','));
      // positive only: opening in the wrong place sends the item back, nothing is taken away
      assert.equal(out.wrong.carrying, false);
      assert.equal(out.wrong.backs, 1);
      assert.equal(out.wrong.wrongAdded, 0);
      assert.equal(out.wrong.scoreChange, 0);
      assert.equal(out.wrong.placed, 0);
      assert.equal(out.final.wrongCount, 0);
      assert.equal(out.final.score, out.final.placed * 10);
      assert.equal(out.final.shelved.length, 3);
      // one short command on the screen at a time
      for (const b of out.banners) { assert.ok(b && b.length <= 8 && !/[，,；。]/.test(b), 'one short command: ' + b); assert.doesNotMatch(b, /[啦喇]$/); }
      // things to pick up stay off the bottom edge of the screen
      assert.ok(out.lowest <= 0.82, 'lowest pick-up point: ' + out.lowest.toFixed(2));
    } finally { await context.close(); }
  });
}

test('left side mirrors the scene; Level 3 / 4 supermarket is not switched to the Level 5 way', { timeout: 120000 }, async (t) => {
  if (!browser) return t.skip('playwright unavailable');
  const pts = {};
  for (const side of ['right', 'left']) {
    const { context, page, errors } = await openPage(VIEWPORTS.laptop);
    try {
      pts[side] = await page.evaluate(async (side) => {
        const qa = window.__qa;
        qa.startGame({ level: '5', theme: 'supermarket', duration: 900, affectedSide: side, shopListSize: 'short' });
        await new Promise(r => setTimeout(r, 900)); window.requestAnimationFrame = () => 0;
        const c = document.getElementById('gameCanvas');
        for (let k = 0; k < 80; k++) {
          const s = qa.shop5.state(), p = qa.shop5.points();
          if (s.step && s.step.kind === 'rep' && s.anim === 'idle' && p) return { x: p.src.x, y: p.src.y, cw: s.cw, action: s.step.action };
          for (let i = 0; i < 6; i++) { qa.setHandAt(c.width * 0.5, c.height * 0.5, false, true); window.advanceTime(33, 1); }
        }
        return null;
      }, side);
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  }
  assert.equal(pts.right.action, 'cart');
  assert.ok(Math.abs(pts.right.x + pts.left.x - pts.right.cw) < 2, 'mirrored: ' + pts.right.x + ' / ' + pts.left.x);
  assert.ok(Math.abs(pts.right.y - pts.left.y) < 2);
  const { context, page, errors } = await openPage(VIEWPORTS.laptop);
  try {
    const s = await page.evaluate(async () => {
      const qa = window.__qa;
      qa.startGame({ level: '3', theme: 'supermarket', duration: 900, affectedSide: 'right', shopListSize: 'short' });
      await new Promise(r => setTimeout(r, 600));
      const st = qa.shop5.state(); return { on: st.on, adv: st.adv, ease: st.ease, pts: qa.shop5.points() };
    });
    assert.deepEqual(errors, []);
    assert.equal(s.on, false);
    assert.notEqual(s.adv, 'shop5');
    assert.equal(s.ease, 0);
  } finally { await context.close(); }
});
