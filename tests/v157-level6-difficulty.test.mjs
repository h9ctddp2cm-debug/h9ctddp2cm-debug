import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// v157 — therapist request (8 Dec): Level 6 gets a difficulty choice for how
// firmly the fingers must pinch.
//   簡單 (easy)   = the judgement used so far, not one number changed (default)
//   中等 (medium) = the pinch has to be a little firmer; every helper stays
//   難 (hard)     = the firmest pinch, and no helper picks up or puts down for
//                   the patient: an opened hand, a pinch and a let-go are needed
// Chopstick dim sum does not read the fingers (stay-to-place), so it has no
// such choice. The other flow is not affected.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(path.join(root, 'index.html'), 'utf8');
const loc = readFileSync(path.join(root, 'localization.js'), 'utf8');
const has = s => src.includes(s);

test('v157 markers', () => {
  const sw = readFileSync(path.join(root, 'service-worker.js'), 'utf8');
  const manifest = readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');
  assert.ok(sw.includes('const CACHE_VERSION = "fthue-rehab-v160-20261208-supermarket-ring-size";'));
  assert.ok(has('const LEVEL_APP_BUILD = "v160-20261208-supermarket-ring-size";'));
  assert.ok(manifest.includes('"start_url": "./index.html?build=v160-20261208-supermarket-ring-size"'));
  assert.ok(has('perf v160'));
});

test('v157 source: one setting, easy is the default and keeps every existing number', () => {
  assert.ok(has("level6Grip: 'easy',"));
  assert.ok(has("const LEVEL6_GRIP_TIERS = ['easy','medium','hard'];"));
  assert.ok(has("function level6GripApplies(){ return !research.active && state.level === '67' && state.level6Task !== 'chopsticks'; }"));
  assert.ok(has("function level6Strict(){ return level6GripTier() === 'hard'; }"));
  // easy returns the existing entry point itself
  const bare = src.slice(src.indexOf('function level6BarePinchEnter('), src.indexOf('const LEVEL6_GRIP_TOOL_ENTER'));
  assert.ok(bare.includes('if(!f) return enter;'));
  const tool = src.slice(src.indexOf('function level6ToolPinchEnter('), src.indexOf('function level6ToolPinchEnter(') + 400);
  assert.ok(tool.includes("if(tier === 'easy' || !t || !Number.isFinite(t.enter)) return t ? t.enter : NaN;"));
  // the existing numbers are still there
  for(const s of ['const PINCH_ENTER = 0.58', 'const PUBLIC_PEG_ENTER_RATIO = 0.25;', 'const LEVEL6_AUTO_PLACE_MS = 400;',
    'const LAUNDRY_AUTO_HANG_MS = 400;', 'const LEVEL6_ARRIVE_ARM_MS = 100;', 'const LEVEL6_SQUEEZED_PICK_MS = 300;',
    'const DIGIFLEX_RELATIVE_RISE = 0.25;', 'const DIGIFLEX_OFF_FRACTION = 0.4;', 'const XMAS_AUTO_HANG_MS = 15000;']){
    assert.ok(has(s), s);
  }
  // let-go points are not touched by the setting
  assert.ok(has('const bothReopened = (indexRatio >= exit && middleRatio >= exit)'));
  assert.ok(has('const bothReopened = nearRatio >= t.nearExit && farRatio >= t.farExit;'));
  // hard switches the helpers off in one place each
  for(const fn of ['laundryAutoHangEnabled', 'level6AutoPlaceEnabled', 'level6ArriveArmEnabled']){
    assert.match(src, new RegExp('function ' + fn + '\\(\\)\\{\\n\\s*if\\(level6Strict\\(\\)\\) return false;'));
  }
  assert.match(src, /function level6QuickReadyEnabled\(\)\{\n[^\n]*\n\s*if\(level6Strict\(\)\) return false;/);
  // letting go on the way (v153) is a real let-go and stays in every tier
  assert.ok(has('function level6ReleaseAnywhere(){ return isLevel6() && !isLevel6Chopsticks() && !isLevel6DigiflexTask(); }'));
  // chopsticks stays a stay-to-place game
  assert.ok(has("id:'chopsticks', theme:'chopstick_dimsum',\n    gameType:'dwell',"));
  // English
  for(const s of ["'難度':'Difficulty'", "'簡單':'Easy'", "'難':'Hard'"]) assert.ok(loc.includes(s), s);
});

const SCALE = 0.2597;
const CAL = {
  enter: 0.31, nearExit: 0.32, farExit: 0.35, nearOpen: 0.344, farOpen: 0.374, scoreOpen: 0.5,
  nearClosed: 0.25, farClosed: 0.28, nearRange: 0.20, farRange: 0.20,
  comboClosed: 0.26, comboRange: 0.20,
};

let browser = null;
before(async () => {
  try{
    const { chromium } = await import('playwright');
    browser = await chromium.launch();
  }catch(error){
    console.warn('playwright unavailable; browser checks skipped:', error.message);
  }
});
after(async () => { if(browser) await browser.close(); });

async function withPage(t, fn, arg, viewport = { width: 1413, height: 653 }){
  if(!browser){ t.skip('playwright unavailable'); return null; }
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__qa && window.__qa.startGame);
  try{
    const out = await page.evaluate(fn, arg);
    assert.deepEqual(errors, []);
    return out;
  }finally{ await context.close(); }
}

test('v157 e2e: three fingers (flowers) — easy pinches where it always did; medium and hard need a firmer pinch; letting go is the same', async t => {
  const r = await withPage(t, () => {
    const qa = window.__qa, out = {};
    for(const tier of ['easy', 'medium', 'hard', undefined]){
      qa.startGame({ level: '67', level6Task: 'flowers', duration: 900, affectedSide: 'right', level6Grip: tier });
      const o = {};
      for(const x of [0.59, 0.57, 0.55, 0.54, 0.51, 0.50, 0.45]) o[x] = qa.gestureProbe.pinch(x, false).isPinching;
      o.keeps = qa.gestureProbe.pinch(0.60, true).isPinching;
      o.letsGo = !qa.gestureProbe.pinch(0.63, true).isPinching;
      out[tier || 'unset'] = o;
    }
    return out;
  });
  if(!r) return;
  assert.deepEqual(r.easy, { 0.59: false, 0.57: true, 0.55: true, 0.54: true, 0.51: true, 0.5: true, 0.45: true, keeps: true, letsGo: true });
  assert.deepEqual(r.unset, r.easy, 'no choice made = easy');
  assert.deepEqual(r.medium, { 0.59: false, 0.57: false, 0.55: false, 0.54: true, 0.51: true, 0.5: true, 0.45: true, keeps: true, letsGo: true });
  assert.deepEqual(r.hard, { 0.59: false, 0.57: false, 0.55: false, 0.54: false, 0.51: false, 0.5: true, 0.45: true, keeps: true, letsGo: true });
});

test('v157 e2e: with a tool (clothes peg, calibrated) — the same three steps', async t => {
  const r = await withPage(t, ({ CAL, SCALE }) => {
    const qa = window.__qa, out = {};
    for(const tier of ['easy', 'medium', 'hard']){
      qa.startGame({ level: '67', level6Task: 'peg', laundryPegStory: false, duration: 900, affectedSide: 'right', level6Grip: tier });
      qa.setLevel6PersonalToolCalibration({ pinch: CAL });
      const o = {};
      const feed = (a, n) => { for(let i = 0; i < n; i++) qa.setLevel6ToolFrame({ stepMs: 33, poseMissing: ['shoulder', 'elbow', 'wrist'], nx: .5, ny: .5, gesture: 'open', apertures: { index: a[0] * SCALE, middle: a[1] * SCALE } }); };
      for(const a of [0.305, 0.295, 0.28]){
        feed([0.45, 0.48], 12); feed([a, a], 14);
        o[a] = qa.level6ToolState().isGrasping;
      }
      out[tier] = o;
    }
    return out;
  }, { CAL, SCALE });
  if(!r) return;
  assert.deepEqual(r.easy, { 0.305: true, 0.295: true, 0.28: true });
  assert.deepEqual(r.medium, { 0.305: false, 0.295: true, 0.28: true });
  assert.deepEqual(r.hard, { 0.305: false, 0.295: false, 0.28: true });
});

/* One item from start to finish.
   rest  = a squeezing hand rests on the item and never opens (1.5 s)
   nudge = it relaxes only a little, then squeezes again
   open / pinch = it really opens, then pinches
   stay  = carried to the target and kept pinched there (1.5 s)
   letGo = the hand opens on the target */
function flow(t, task, tier){
  return withPage(t, async ({ task, tier, CAL, SCALE }) => {
    const qa = window.__qa;
    const start = task === 'rack' ? { level6Task: 'peg', laundryPegStory: false } : { level6Task: task };
    qa.startGame({ level: '67', duration: 900, affectedSide: 'right', ...start, level6Grip: tier });
    const tool = task === 'peg' || task === 'rack' || task === 'xmastree';
    if(tool) qa.setLevel6PersonalToolCalibration({ pinch: CAL });
    if(task === 'peg') qa.laundryStory.skipScene();
    if(task === 'xmastree'){
      await new Promise(r => setTimeout(r, 700));
      window.requestAnimationFrame = () => 0;
      const x = qa.xmasStory; let g = 0;
      while(x.state().step && x.state().step.kind === 'scene' && g++ < 10){ x.skipScene(); window.advanceTime(60, 2); }
      window.advanceTime(1200, 24); x.settleCamera(); window.advanceTime(100, 3);
    }
    const l = qa.level67Layout(), W = l.canvas.width, H = l.canvas.height;
    const gap = { closed: 0.42 * SCALE, open: 0.85 * SCALE, nudge: 0.60 * SCALE };
    const state = () => {
      const s = qa.level6ToolState();
      const o = { held: !!s.held, done: s.correctCount };
      if(task === 'peg') o.held = qa.laundryPeg.state().carrying;
      if(task === 'xmastree'){ o.held = qa.xmasStory.l5().held; o.auto = qa.xmasStory.state().autoReps; }
      return o;
    };
    const walk = (p, posture, frames) => {
      for(let i = 0; i < frames; i++){
        const f = { stepMs: 33, poseMissing: ['shoulder', 'elbow', 'wrist'], nx: p.x / W, ny: p.y / H };
        if(tool){ const a = posture === 'closed' ? [0.26, 0.29] : (posture === 'nudge' ? [0.295, 0.325] : [0.45, 0.48]);
          f.gesture = 'open'; f.apertures = { index: a[0] * SCALE, middle: a[1] * SCALE }; }
        else{ f.gesture = posture === 'closed' ? 'closed' : 'open'; f.apertures = { index: gap[posture], middle: gap[posture] }; }
        qa.setLevel6ToolFrame(f);
      }
      return state();
    };
    let from, to = null;
    if(task === 'peg'){ const pts = qa.laundryPeg.points(); from = pts.src; to = pts.dst; }
    else if(task === 'flowers'){ from = qa.flowers.state().palette[1]; to = { x: l.targets[0].x, y: l.targets[0].y }; }
    else if(task === 'xmastree'){ from = qa.xmasStory.l5().item;
      for(let gy = 0.15; gy < 0.8 && !to; gy += 0.05) for(let gx = 0.2; gx < 0.9 && !to; gx += 0.05) if(qa.xmasStory.l5InZone(W * gx, H * gy)) to = { x: W * gx, y: H * gy }; }
    else if(task === 'rack'){ from = l.items[0]; const z = l.targets[0]; to = { x: z.x, y: z.y - z.h * 0.2 }; }
    else{ from = l.items.find(it => it.type === 'card') || l.items.find(it => it.type !== 'card_other') || l.items[0]; to = { x: l.targets[0].x, y: l.targets[0].y }; }
    const out = {};
    out.rest = walk(from, 'closed', 45);
    if(!out.rest.held){ walk(from, 'nudge', 12); out.nudge = walk(from, 'closed', 18); }
    if(!state().held){ out.open = walk(from, 'open', 16); out.pinch = walk(from, 'closed', 18); }
    walk({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }, 'closed', 6);
    out.stay = walk(to, 'closed', 45);
    out.letGo = walk(to, 'open', 40);
    return out;
  }, { task, tier, CAL, SCALE });
}

const TASKS = [['cards', 'playing cards'], ['mahjong', 'mahjong'], ['flowers', 'flowers'], ['rack', 'peg laundry (rack)'], ['peg', 'peg laundry (story)'], ['xmastree', 'Christmas tree']];
for(const [task, name] of TASKS){
  test(`v157 e2e: Level 6 ${name} — hard needs an opened hand, a pinch and a let-go; nothing is picked up or put down for the patient`, async t => {
    const r = await flow(t, task, 'hard'); if(!r) return;
    assert.equal(r.rest.held, false, 'a hand that never opened does not pick up');
    assert.equal(r.nudge.held, false, 'a small relax is not an opened hand');
    assert.equal(r.open.held, false);
    assert.equal(r.pinch.held, true, 'open, then pinch: picked up');
    assert.equal(r.stay.held, true, 'staying on the target does not put it down');
    assert.equal(r.stay.done, 0);
    assert.equal(r.letGo.held, false);
    assert.equal(r.letGo.done, 1, 'letting go on the target counts');
    if(task === 'xmastree') assert.equal(r.letGo.auto, 0);
  });

  for(const tier of ['easy', 'medium']){
    test(`v157 e2e: Level 6 ${name} — ${tier} keeps the helpers: staying on the target puts the item down`, async t => {
      const r = await flow(t, task, tier); if(!r) return;
      if(task !== 'flowers') assert.equal(r.rest.held, true, 'a squeezing hand resting on the item picks it up');
      else assert.equal(r.pinch.held, true);
      assert.equal(r.stay.held, false);
      assert.equal(r.stay.done, 1, 'placed without opening the hand');
      assert.equal(r.letGo.done, 1);
    });
  }
}

test('v157 e2e: Christmas tree, hard — waiting 16 s does not hang the item by itself (easy still does)', async t => {
  const run = tier => withPage(t, async ({ tier }) => {
    const qa = window.__qa;
    qa.startGame({ level: '67', duration: 900, affectedSide: 'right', level6Task: 'xmastree', level6Grip: tier });
    await new Promise(r => setTimeout(r, 700));
    window.requestAnimationFrame = () => 0;
    const x = qa.xmasStory; let g = 0;
    while(x.state().step && x.state().step.kind === 'scene' && g++ < 10){ x.skipScene(); window.advanceTime(60, 2); }
    window.advanceTime(1200, 24); x.settleCamera(); window.advanceTime(100, 3);
    window.advanceTime(16000, 320);
    return { auto: x.state().autoReps, done: qa.level6ToolState().correctCount };
  }, { tier });
  const hard = await run('hard'); if(!hard) return;
  const easy = await run('easy');
  assert.deepEqual(hard, { auto: 0, done: 0 });
  assert.equal(easy.auto, 1);
});

test('v157 e2e: egg fried rice — a small squeeze counts on easy only, a medium one on easy and medium, a firm one on all three', async t => {
  const r = await withPage(t, () => {
    const qa = window.__qa, c = qa.cook, out = {};
    const pause = () => { const d = c.debug(); const until = Math.max(d.outcomeUntil, d.readyAt); if(d.now < until) window.advanceTime(until - d.now + 200); };
    const ramp = (lo, hi) => {
      pause();
      const stepMs = 33, before = c.step().reps, idx = c.step().idx;
      const feed = curl => qa.setLevel6ToolFrame({ curl, stepMs, nx: .5, ny: .55 });
      for(let k = 0; k < 10; k++) feed(lo);
      for(let x = 0; x < 1000; x += stepMs) feed(lo + (hi - lo) * x / 1000);
      for(let x = 0; x < 400; x += stepMs) feed(hi);
      for(let x = 0; x < 800; x += stepMs) feed(hi - (hi - lo) * x / 800);
      for(let k = 0; k < 15; k++) feed(lo);
      const s = c.step();
      return s.idx === idx ? s.reps - before : 1;
    };
    for(const tier of ['easy', 'medium', 'hard']){
      qa.startGame({ level: '67', level6Task: 'cooking', duration: 300, affectedSide: 'right', level6Grip: tier });
      out[tier] = { small: ramp(.20, .235), medium: ramp(.20, .245), firm: ramp(.20, .30) };
    }
    return out;
  }, null, { width: 1180, height: 820 });
  if(!r) return;
  assert.deepEqual(r.easy, { small: 1, medium: 1, firm: 1 });
  assert.deepEqual(r.medium, { small: 0, medium: 1, firm: 1 });
  assert.deepEqual(r.hard, { small: 0, medium: 0, firm: 1 });
});

test('v157 e2e: the 難度 card is in view on the settings page for Level 6 (not for chopstick dim sum, not for Level 5), and the choice is used', async t => {
  const r = await withPage(t, async () => {
    const q = window.__qa, wait = ms => new Promise(res => setTimeout(res, ms));
    const card = () => {
      const el = document.getElementById('level6GripCard'), box = el.getBoundingClientRect();
      return { shown: !el.hidden && getComputedStyle(el).display !== 'none', inAdvanced: !!el.closest('details'),
        inView: box.top >= 0 && box.bottom <= innerHeight,
        buttons: [...el.querySelectorAll('.option-btn')].map(b => b.textContent.trim()), small: el.querySelectorAll('.option-btn small').length,
        selected: el.querySelector('.option-btn.selected').textContent.trim(),
        preview: document.getElementById('preview-level6-grip').textContent };
    };
    const out = {};
    q.selectLevel('67'); await wait(200); q.selectActivity('flowers'); await wait(200); scrollTo(0, 0); out.flowers = card();
    document.querySelector('[data-level6-grip="hard"]').click(); await wait(50); out.afterHard = card(); out.hardTier = q.level6Grip().tier; out.strict = q.level6Grip().strict;
    document.querySelector('[data-level6-grip="medium"]').click(); await wait(50); out.afterMedium = card(); out.mediumStrict = q.level6Grip().strict;
    q.selectLevel('67'); await wait(200); q.selectActivity('chopstick_dimsum'); await wait(200); out.chopsticks = card().shown; out.chopsticksTier = q.level6Grip().tier;
    q.selectLevel('67'); await wait(200); q.selectActivity('cooking'); await wait(200); out.cooking = card().shown;
    q.selectLevel('67'); await wait(200); q.selectActivity('peg_laundry'); await wait(200); out.peg = card().shown;
    q.selectLevel('5'); await wait(200); q.selectActivity('dimsum'); await wait(200); out.level5 = card().shown; out.level5Tier = q.level6Grip().tier;
    return out;
  }, null, { width: 1413, height: 653 });
  if(!r) return;
  assert.deepEqual(r.flowers.buttons, ['簡單', '中等', '難']);
  assert.equal(r.flowers.small, 0, 'the three buttons carry the name only — no describing line underneath');
  assert.equal(r.flowers.shown, true);
  assert.equal(r.flowers.inAdvanced, false);
  assert.equal(r.flowers.inView, true);
  assert.equal(r.flowers.selected, '簡單');
  assert.equal(r.flowers.preview, '簡單');
  assert.equal(r.afterHard.selected, '難');
  assert.equal(r.afterHard.preview, '難');
  assert.equal(r.hardTier, 'hard');
  assert.equal(r.strict, true);
  assert.equal(r.afterMedium.selected, '中等');
  assert.equal(r.mediumStrict, false);
  assert.equal(r.chopsticks, false);
  assert.equal(r.chopsticksTier, 'easy');
  assert.equal(r.cooking, true);
  assert.equal(r.peg, true);
  assert.equal(r.level5, false);
  assert.equal(r.level5Tier, 'easy');
});

test('v157 e2e: the opening instructions — hard asks the patient to let go; easy and medium keep the wait-a-moment lines', async t => {
  const r = await withPage(t, async () => {
    const q = window.__qa, out = {};
    const games = [['flowers', {}], ['cards', {}], ['mahjong', {}], ['peg', { laundryPegStory: true }], ['peg', { laundryPegStory: false }], ['xmastree', {}], ['cooking', {}], ['chopsticks', {}]];
    for(const tier of ['easy', 'medium', 'hard']){
      out[tier] = [];
      for(const [task, extra] of games){
        q.startGame(Object.assign({ level: '67', duration: 900, affectedSide: 'right', level6Task: task, level6Grip: tier }, extra));
        q.showRules();
        out[tier].push([...document.querySelectorAll('#rulesContent > div > span:last-child')].map(x => x.textContent.trim()).join('|'));
      }
    }
    return out;
  });
  if(!r) return;
  assert.deepEqual(r.medium, r.easy, 'medium reads the same opening lines as easy');
  assert.deepEqual(r.easy.slice(0, 6), [
    '三隻手指，捏起枝花|擺去花瓶|等一等，就放低',
    '睇上面要邊隻花|三隻手指，捏起張牌|擺去放牌區，等一等',
    '揀一組牌|三隻手指，捏起佢|擺去放牌區，等一等',
    '隻手去着燈嗰度|捏住衣夾，攞起件衫|擺到目的地，等一等',
    '捏住衣夾，攞起件衫|舉高，擺去衫架|等一等，就掛好',
    '攞燈飾|掛燈飾',
  ]);
  assert.deepEqual(r.hard.slice(0, 6), [
    '三隻手指，捏起枝花|擺去花瓶|打開隻手，放低',
    '睇上面要邊隻花|三隻手指，捏起張牌|擺去放牌區，打開隻手',
    '揀一組牌|三隻手指，捏起佢|擺去放牌區，打開隻手',
    '隻手去着燈嗰度|捏住衣夾，攞起件衫|擺到目的地，放鬆',
    '捏住衣夾，攞起件衫|舉高，擺去衫架|放鬆，就掛好',
    '捏住，攞燈飾|鬆開，掛燈飾',
  ]);
  assert.ok(!r.hard.slice(0, 6).some(x => x.includes('等一等')), 'no wait-a-moment line on hard');
  assert.deepEqual(r.hard.slice(6), r.easy.slice(6), 'egg fried rice and chopstick dim sum read the same on every tier');
  const loc = readFileSync(new URL('../localization.js', import.meta.url), 'utf8');
  for(const line of ['擺到目的地，放鬆', '放鬆，就掛好', '捏住，攞燈飾', '鬆開，掛燈飾']) assert.ok(loc.includes("'" + line + "':"), line + ' has an English line');
});
