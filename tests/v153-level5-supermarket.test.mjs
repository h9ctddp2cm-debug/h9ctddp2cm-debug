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
    const out = { first: qa.shop5.state(), steps: [], banners: [], lowest: 0, wrongTried: false, problems: [], real: [] };
    for (let k = 0; k < 220; k++) {
      const s = qa.shop5.state(), p = qa.shop5.points();
      if (qa.state().screen !== 'game' || s.rounds >= 1) break;
      if (!s.step || s.step.kind !== 'rep' || s.anim !== 'idle' || !p) { h(c.width * 0.5, c.height * 0.5, false, 6); continue; }
      const act = s.step.action;
      out.lowest = Math.max(out.lowest, p.src.y / s.ch);
      out.banners.push(s.step.banner);
      const real = act === 'octopus' || act === 'givebag' || act === 'takebag';
      const farFrom = q => [[0.15, 0.22], [0.85, 0.22], [0.5, 0.2], [0.15, 0.6], [0.85, 0.6]].map(([a, b]) => ({ x: c.width * a, y: c.height * b }))
        .sort((m, n) => Math.hypot(n.x - q.x, n.y - q.y) - Math.hypot(m.x - q.x, m.y - q.y))[0];
      if (real) {
        // the patient holds a real card / a real bag: the shape of the hand does not matter in these steps
        out.real.push(act);
        if (act === 'takebag') {
          // staying at the bag for a moment takes it, fist or open hand alike; nothing has to be let go
          const fist = out.real.filter(a => a === 'takebag').length % 2 === 1;
          const b = h(p.src.x, p.src.y, fist, 24);
          if (b.placed !== s.placed + 1) out.problems.push(act + ': staying at the bag did not take it');
          out.steps.push(act); continue;
        }
        const fist = act === 'octopus';
        const b = h(p.src.x, p.src.y, !fist, 3);   // octopus: an open hand takes it; bag: a fist takes it
        if (!b.carrying || b.heldId == null) { out.problems.push(act + ': the hand reaching it did not take it'); continue; }
        if (b.prompt === '揸拳頭' || b.prompt === '打開隻手') out.problems.push(act + ': asked for a hand shape');
        out.banners.push(b.step.banner);
        // opening or closing the hand somewhere else never drops it
        const far = farFrom(p.dst);
        const o1 = h(far.x, far.y, false, 20), o2 = h(far.x, far.y, true, 20);
        if (!o1.carrying || !o2.carrying || o2.backs !== s.backs || o2.placed !== s.placed) out.problems.push(act + ': dropped on the way');
        if (o1.prompt !== '擺去着燈嗰度') out.problems.push(act + ': prompt on the way was ' + o1.prompt);
        if (!lost(20).carrying) out.problems.push(act + ': dropped while the hand was not seen');
        // arriving is enough: no opening of the hand
        const e = h(p.dst.x, p.dst.y, fist, 12);
        if (e.placed !== s.placed + 1) out.problems.push(act + ': arriving at the lit place did not finish the step');
        h(p.dst.x, p.dst.y, fist, 8);
        out.steps.push(act); continue;
      }
      h(p.src.x, p.src.y, false, 14);
      const b = h(p.src.x, p.src.y, true, 14);
      if (!p.dst) {
        // the trolley: a fist holds it, and the hand has to open (anywhere) before it counts
        out.steps.push(act);
        if (!b.carrying || b.placed !== s.placed) out.problems.push(act + ': a fist alone must only hold');
        out.banners.push(b.step.banner);
        if (b.prompt !== '打開隻手') out.problems.push(act + ': prompt while holding was ' + b.prompt);
        const k2 = h(p.src.x - c.width * 0.12, p.src.y - c.height * 0.1, true, 20);
        if (!k2.carrying || k2.placed !== s.placed) out.problems.push(act + ': a fist alone must keep holding');
        let e; for (let i = 0; i < 80; i++) { e = h(p.src.x - c.width * 0.12, p.src.y - c.height * 0.1, false, 1); if (e.anim !== 'idle') break; }
        if (e.placed !== s.placed + 1) out.problems.push(act + ': opening the hand did not finish the step');
        continue;
      }
      if (!b.carrying) { out.problems.push(act + ': not picked up'); continue; }
      out.banners.push(b.step.banner);
      if (!out.wrongTried) {
        out.wrongTried = true;
        // a place far from the lit one
        const far = farFrom(p.dst);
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
      assert.deepEqual(out.real, ['octopus', 'givebag', 'takebag'], 'only the card and the bag are free of hand shapes');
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

test('every step ends with an opened hand, except the real Octopus card and the real shopping bag', () => {
  assert.ok(html.includes('const SHOP5_REAL_PROPS = { octopus:1, givebag:1, takebag:1 };'));
  assert.ok(html.includes('const SHOP5_REAL_STAY_MS = 500, SHOP5_REAL_ARRIVE_MS = 200;'));
  const update = functionSource('shop5Update');
  assert.ok(update.includes('if(shop5RealProp(st)){ shop5RealUpdate(pts,id); return; }'));
  assert.ok(!update.includes('shop5Place(pts.src); return; }   //'), 'a fist alone no longer finishes the trolley step');
  assert.ok(update.includes('const done=picker.poll([held], null);') && update.includes('if(done===id) shop5Place(pts.src);'), 'the trolley is let go by opening the hand');
  const real = functionSource('shop5RealUpdate');
  assert.ok(!/isGrasping|handReleasedOrOpen|picker\.poll/.test(real), 'the card and bag steps do not look at the shape of the hand');
  assert.ok(!real.includes('backs++'), 'the card and the bag never go back');
  const text = functionSource('shop5StepText');
  assert.ok(text.includes("c.say='揸拳頭攞架購物車，再打開隻手'"));
  assert.ok(text.includes("t('攞返環保袋','','Take the shopping bag back','')") && !text.includes("'揸拳頭，'+pick"), 'no fist is asked for the bag');
  assert.ok(html.includes('八達通同環保袋：可以畀病人揸住真嘅卡同袋。嗰幾下唔使揸拳頭，亦唔使打開手。'));
});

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
