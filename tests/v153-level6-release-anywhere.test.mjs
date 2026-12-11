import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// v153 — therapist requests (4 and 5 Dec): at Level 6, a patient who can control
// the arm still decides where to let go, but a patient who cannot (for example
// ataxic hemiparesis) may let go on the way: once the hand has been seen moving
// towards the target after a pick-up, opening the hand anywhere sends the item
// to its place and counts as a normal success. A hand that never moved towards
// the target behaves as before (nothing is counted, nothing is marked wrong by
// this rule). Covers flowers, playing cards, mahjong, the peg laundry (story and
// rack layouts) and the Christmas tree. The chopsticks games (stay-to-place, no
// let-go signal) and the egg fried rice (squeeze count) are not included.
// The let-go signal, its timing and every pick-up rule are unchanged, and an
// unseen hand still never places anything.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(path.join(root, 'index.html'), 'utf8');
const has = s => src.includes(s);

test('v153 source wiring: one switch for Level 6, chopsticks and the squeeze-count game excluded; the hand must have moved towards the target', () => {
  assert.ok(has('function level6ReleaseAnywhere(){ return isLevel6() && !isLevel6Chopsticks() && !isLevel6DigiflexTask(); }'));
  // "moved towards": closest approach since the pick-up, 6% of the short screen edge or 30% of the way, whichever is less
  assert.ok(has('const LEVEL6_TOWARD_FRAC = 0.06, LEVEL6_TOWARD_SHARE = 0.30;'));
  assert.ok(has('return Math.min(level6Toward.d0*LEVEL6_TOWARD_SHARE,Math.min(gameCanvas.width,gameCanvas.height)*LEVEL6_TOWARD_FRAC);'));   // v168: same amount, now in level6TowardNeed()
  assert.ok(has('return t.d0-t.best>=level6TowardNeed();'));
  // an unseen hand is never measured
  const note = src.slice(src.indexOf('function level6TowardNote('), src.indexOf('function level6MovedToward('));
  assert.ok(note.includes('if(cursorX<0||!handDetected||detectionHeldGrace) return;'));
  // flowers
  // v168: a flower carried back to its own place in the tray and let go there is put back instead
  assert.ok(has("if(ev.drop && !ev.zone && level6ReleaseAnywhere() && level6MovedToward(carriedWas)\n      && !level6CameBackHome(carriedWas, zones[0], flowers.palette.find(p=>p.id === carriedWas))) ev.zone = zones[0];"));
  // mahjong
  // v168: a tile group carried back to its own place and let go there is put back instead
  assert.ok(has("if(hit === '__invalid__' && level6ReleaseAnywhere() && level6MovedToward(heldWas)\n      && !level6CameBackHome(heldWas, affectedSelectionZone(), items.find(it=>it.id === heldWas))) hit = heldWas;"));
  // cards: only the wanted suit is taken; another suit goes back as before
  assert.ok(has("if(hit === '__invalid__' && level6ReleaseAnywhere() && level6MovedToward(heldWas)){"));
  assert.ok(has('if(was && !was.gone && was.suit === cards.suit) hit = heldWas;'));
  // peg laundry story
  assert.ok(has("if(level6ReleaseAnywhere() && level6MovedToward('peg-step-'+laundryStory.idx)){"));
  assert.ok(has("if(done===heldId){ laundryPegPlace({ x:cursorX, y:cursorY }); return; }"));
  // shared drop code (rack layout, Christmas tree)
  assert.ok(has('if(!onPlate && level6MovedToward(heldItem)) onPlate = level6AnywhereTarget(heldItem, targets);'));
  assert.ok(has('else if(isXmas6Game()&&level6ReleaseAnywhere()&&level6MovedToward(item)) xmas5Settle(L,want,null,null);'));
});

test('v153 source wiring: nothing about detection or timing was changed', () => {
  // the two shared pick-up helpers keep their own let-go rule
  assert.ok(has("return !releaseZone || heldItemTouchesZone(held, releaseZone, level5EasyReach()) ? id : '__invalid__';"));
  assert.ok(has('const LEVEL6_AUTO_PLACE_MS = 400;'));
  assert.ok(has('const PUBLIC_LEVEL56_DETECTION_LOST_GRACE_MS = 1500;'));
  // staying at the destination still places by itself (peg story)
  assert.ok(has('if(now-laundryPeg.stayStart>=LEVEL6_AUTO_PLACE_MS) laundryPegPlace({ x:cursorX, y:cursorY });'));
  // chopsticks stays a stay-to-place game
  assert.ok(has("id:'chopsticks', theme:'chopstick_dimsum',\n    gameType:'dwell',"));
  // a garment that is not on the order is not forced onto a rack
  const fn = src.slice(src.indexOf('function level6AnywhereTarget('), src.indexOf('function level6ToolWords('));
  assert.ok(fn.includes('if(!isLaundryBasicGame() && !laundryOrderAccepts(item)) return null;'));
  assert.ok(fn.includes("if(isXmas6Game()) return list.find(t=>t.type==='xmas_tree')||null;"));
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

/* One pick-up, a carry to a place that is NOT a target, a camera drop-out, then
   the hand lets go there. `task` 'rack' = the peg laundry with the rack layout. */
async function play(t, task, opts = {}){
  if(!browser){ t.skip('playwright unavailable'); return null; }
  const context = await browser.newContext({ viewport: opts.viewport || { width: 1413, height: 653 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'domcontentloaded' });
  try{
    const out = await page.evaluate(async ({ task, opts, CAL, SCALE }) => {
      const qa = window.__qa;
      const start = task === 'rack' ? { level6Task: 'peg', laundryPegStory: false } : { level6Task: task };
      qa.startGame({ level: opts.level || '67', duration: 900, affectedSide: opts.side || 'right', ...start, ...(opts.start || {}) });
      const peg = task === 'peg' || task === 'rack';
      if(peg) qa.setLevel6PersonalToolCalibration({ pinch: CAL });
      if(task === 'peg') qa.laundryStory.skipScene();
      if(task === 'xmastree'){
        await new Promise(r => setTimeout(r, 700));   // let the opening picture load
        window.requestAnimationFrame = () => 0;
        const x = qa.xmasStory; let g = 0;
        while(x.state().step && x.state().step.kind === 'scene' && g++ < 10){ x.skipScene(); window.advanceTime(60, 2); }
        window.advanceTime(1200, 24); x.settleCamera(); window.advanceTime(100, 3);
      }
      const l = qa.level67Layout(), W = l.canvas.width, H = l.canvas.height;
      const gap = { closed: 0.42 * SCALE, open: 0.85 * SCALE };
      const out0 = {};
      const state = () => {
        const s = qa.level6ToolState(), g = qa.state();
        const o = { held: !!s.held, correct: s.correctCount, wrong: g.wrongCount, score: g.score, toward: s.toward.ok };
        if(task === 'peg'){ const p = qa.laundryPeg.state(); o.carrying = p.carrying; o.placed = p.placed; o.anim = qa.laundryStory.state().anim; }
        if(task === 'xmastree'){ const x = qa.xmasStory.state(); o.anim = x.anim; o.auto = x.autoReps; }
        if(task === 'flowers') o.flowers = qa.flowers.state().placed;
        return o;
      };
      const walk = (p, posture, frames) => {
        for(let i = 0; i < frames; i++){
          const f = { stepMs: 33, poseMissing: ['shoulder', 'elbow', 'wrist'], nx: p.x / W, ny: p.y / H };
          if(posture === 'none') f.noHand = true;
          else if(peg){ const a = posture === 'closed' ? [0.26, 0.29] : [0.45, 0.48]; f.gesture = 'open'; f.apertures = { index: a[0] * SCALE, middle: a[1] * SCALE }; }
          else{ f.gesture = posture; f.apertures = { index: gap[posture], middle: gap[posture] }; }
          qa.setLevel6ToolFrame(f);
        }
        return state();
      };
      const toward = opts.mode !== 'away';
      let from, away, via = null, dst = null;
      if(task === 'peg'){ const pts = qa.laundryPeg.points(); from = pts.src; dst = pts.dst;
        away = toward ? { x: (pts.src.x + pts.dst.x) / 2, y: Math.min(pts.src.y, pts.dst.y) - H * 0.14 }
          : { x: pts.src.x - (pts.dst.x - pts.src.x) * 0.35, y: pts.src.y - H * 0.10 }; }
      else if(task === 'flowers'){ const fl = qa.flowers.state(); from = fl.palette[1];
        away = toward ? { x: W * 0.14, y: fl.box.zoneBottom + 70 } : { x: from.x - 90, y: from.y + 45 }; }
      else if(task === 'xmastree'){ from = qa.xmasStory.l5().item;
        // towards (tall screen): up the left edge, beside the tree; away: along the table at the bottom
        away = toward ? { x: W * 0.06, y: H * 0.25 } : { x: W * 0.10, y: H * 0.62 };
        via = toward ? { x: W * 0.05, y: H * 0.86 } : null;
        out0.onTree = qa.xmasStory.onTree(away.x, away.y); }
      else if(task === 'rack'){ from = l.items[0]; away = toward ? { x: W * 0.10, y: H * 0.30 } : { x: W * 0.10, y: H * 0.86 }; }
      else{
        from = l.items.find(it => it.type === (opts.pick || 'card')) || l.items.find(it => it.type !== 'card_other') || l.items[0];
        const z = l.targets[0], sgn = z.x > from.x ? 1 : -1;
        away = toward ? { x: from.x + (z.x - from.x) * 0.45, y: H * 0.14 } : { x: from.x - sgn * W * 0.12, y: H * 0.16 };
      }
      if(!via) via = { x: (from.x + away.x) / 2, y: (from.y + away.y) / 2 };
      const zones = (l.targets || []).map(z => ({ x: z.x, y: z.y, w: z.w, h: z.h }));
      const out = { ...out0, away, zones, dst, pickedType: from.type || '' };
      out.arm = walk(from, 'open', 16);
      // v169: a card of another suit needs a long, steady squeeze (1.5 s) before it is picked up
      out.grasp = walk(from, 'closed', opts.pick === 'card_other' ? 60 : 18);
      walk(via, 'closed', 5);
      out.carry = walk(away, 'closed', 8);
      out.lost = walk(away, 'none', 70);          // 2.3 s without a hand
      out.back = walk(away, 'closed', 4);
      out.open = walk(away, 'open', 36);          // the hand lets go, well away from any target
      return out;
    }, { task, opts, CAL, SCALE });
    return { out, errors };
  }finally{ await context.close(); }
}

for(const [task, name] of [['cards', 'playing cards'], ['mahjong', 'mahjong']]){
  test(`v153 e2e: Level 6 ${name} — letting go on the way to the 放牌區 counts; an unseen hand never places`, async t => {
    const r = await play(t, task); if(!r) return;
    const { out, errors } = r;
    const z = out.zones[0];
    assert.ok(Math.abs(out.away.x - z.x) > z.w / 2 + 40, 'the hand lets go well outside the area');
    assert.equal(out.grasp.held, true);
    assert.equal(out.carry.correct, 0);
    assert.equal(out.carry.toward, true);
    assert.equal(out.lost.correct, 0, 'nothing is placed while the camera cannot see the hand');
    assert.equal(out.lost.held, true);
    assert.equal(out.open.held, false);
    assert.equal(out.open.correct, 1, 'letting go on the way takes the card / tiles');
    assert.equal(out.open.wrong, 0);
    assert.ok(out.open.score > 0);
    assert.deepEqual(errors, []);
  });

  test(`v153 e2e: Level 6 ${name} — a hand that moved away from the 放牌區 and lets go is not counted (as before), and not marked wrong`, async t => {
    const r = await play(t, task, { mode: 'away' }); if(!r) return;
    const { out, errors } = r;
    assert.equal(out.grasp.held, true);
    assert.equal(out.carry.toward, false);
    assert.equal(out.open.held, false);
    assert.equal(out.open.correct, 0);
    assert.equal(out.open.wrong, 0);
    assert.deepEqual(errors, []);
  });
}

test('v153 e2e: Level 6 playing cards — a card of another suit let go on the way goes back quietly (not taken, not counted as a miss)', async t => {
  const r = await play(t, 'cards', { pick: 'card_other' }); if(!r) return;
  const { out, errors } = r;
  assert.equal(out.pickedType, 'card_other');
  assert.equal(out.grasp.held, true);
  assert.equal(out.carry.toward, true);
  assert.equal(out.open.held, false);
  assert.equal(out.open.correct, 0);
  assert.equal(out.open.wrong, 0);
  assert.deepEqual(errors, []);
});

test('v153 e2e: Level 6 flowers — a flower lifted towards the planter and let go below it is put into the planter, with no "try again"', async t => {
  const r = await play(t, 'flowers'); if(!r) return;
  const { out, errors } = r;
  const z = out.zones[0];
  assert.ok(out.away.y > z.y + z.h / 2 + 30, 'the hand lets go below the planter area');
  assert.equal(out.grasp.held, true);
  assert.equal(out.carry.toward, true);
  assert.equal(out.lost.flowers, 0);
  assert.equal(out.open.flowers, 1);
  assert.equal(out.open.correct, 1);
  assert.equal(out.open.wrong, 0);
  assert.deepEqual(errors, []);
});

test('v153 e2e: Level 6 flowers — a flower moved away from the planter and let go is not put in (as before)', async t => {
  const r = await play(t, 'flowers', { mode: 'away' }); if(!r) return;
  const { out, errors } = r;
  assert.equal(out.grasp.held, true);
  assert.equal(out.carry.toward, false);
  assert.equal(out.open.flowers, 0);
  assert.equal(out.open.correct, 0);
  assert.deepEqual(errors, []);
});

test('v153 e2e: Level 6 peg laundry (story) — relaxing the peg on the way to the washer puts the garment in; a lost hand keeps it', async t => {
  const r = await play(t, 'peg'); if(!r) return;
  const { out, errors } = r;
  assert.ok(Math.hypot(out.away.x - out.dst.x, out.away.y - out.dst.y) > out.dst.r * 1.6, 'well away from the washer');
  assert.equal(out.grasp.carrying, true);
  assert.equal(out.carry.placed, 0);
  assert.equal(out.carry.toward, true);
  assert.equal(out.lost.carrying, true, 'a lost hand keeps the garment');
  assert.equal(out.lost.placed, 0);
  assert.equal(out.back.carrying, true);
  assert.equal(out.open.carrying, false);
  assert.equal(out.open.placed, 1);
  assert.equal(out.open.score, 10);
  assert.equal(out.open.wrong, 0);
  assert.deepEqual(errors, []);
});

test('v153 e2e: Level 6 peg laundry (story) — relaxing the peg after moving away from the washer keeps the garment with the hand (as before)', async t => {
  const r = await play(t, 'peg', { mode: 'away' }); if(!r) return;
  const { out, errors } = r;
  assert.equal(out.grasp.carrying, true);
  assert.equal(out.carry.toward, false);
  assert.equal(out.open.carrying, true, 'the garment stays with the hand, ready to be carried on');
  assert.equal(out.open.placed, 0);
  assert.equal(out.open.wrong, 0);
  assert.deepEqual(errors, []);
});

test('v153 e2e: Level 6 peg laundry (rack layout) — a peg that went towards the rack and is relaxed beside it hangs the garment', async t => {
  const r = await play(t, 'rack'); if(!r) return;
  const { out, errors } = r;
  const z = out.zones[0];
  assert.ok(out.away.x < z.x - z.w / 2 - 40, 'the hand lets go beside the rack');
  assert.equal(out.grasp.held, true);
  assert.equal(out.carry.toward, true);
  assert.equal(out.lost.correct, 0);
  assert.equal(out.open.held, false);
  assert.equal(out.open.correct, 1);
  assert.equal(out.open.wrong, 0);
  assert.deepEqual(errors, []);
});

test('v153 e2e: Level 6 peg laundry (rack layout) — a peg that never went towards the rack: the garment is set down where it is (as before)', async t => {
  const r = await play(t, 'rack', { mode: 'away' }); if(!r) return;
  const { out, errors } = r;
  assert.equal(out.grasp.held, true);
  assert.equal(out.carry.toward, false);
  assert.equal(out.open.held, false);
  assert.equal(out.open.correct, 0);
  assert.equal(out.open.wrong, 0);
  assert.deepEqual(errors, []);
});

test('v153 e2e: Level 6 Christmas tree (tall screen) — lifted towards the tree and let go beside it: hung as a normal move', async t => {
  const r = await play(t, 'xmastree', { viewport: { width: 820, height: 1180 } }); if(!r) return;
  const { out, errors } = r;
  assert.equal(out.onTree, false, 'the hand lets go beside the tree');
  assert.equal(out.carry.correct, 0);
  assert.equal(out.carry.toward, true);
  assert.equal(out.lost.correct, 0);
  assert.equal(out.open.correct, 1);
  assert.equal(out.open.score, 10);
  assert.equal(out.open.auto, 0, 'counted as the patient\'s own move');
  assert.equal(out.open.wrong, 0);
  assert.deepEqual(errors, []);
});

test('v153 e2e: Level 6 Christmas tree — moved along the table away from the tree and let go: the decoration stays there (as before)', async t => {
  const r = await play(t, 'xmastree', { mode: 'away' }); if(!r) return;
  const { out, errors } = r;
  assert.equal(out.onTree, false);
  assert.equal(out.carry.toward, false);
  assert.equal(out.open.correct, 0);
  assert.equal(out.open.wrong, 0);
  assert.deepEqual(errors, []);
});

test('v153 e2e: Level 5 is not changed by this — a card let go outside the area still goes back', async t => {
  if(!browser){ t.skip('playwright unavailable'); return; }
  const context = await browser.newContext({ viewport: { width: 1413, height: 653 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'domcontentloaded' });
  try{
    const r = await page.evaluate(() => {
      const qa = window.__qa;
      qa.startGame({ level: '5', theme: 'cards', duration: 300, affectedSide: 'right' });
      const l = qa.level67Layout(), it = l.items.find(v => v.type === 'card');
      const h = (x, y, g, n) => { for(let i = 0; i < n; i++){ qa.setHandAt(x, y, g, !g); window.advanceTime(33, 1); } };
      h(it.x, it.y, false, 20); h(it.x, it.y, true, 24);
      const held = !!qa.adv.interactionState().picker.heldId;
      h(l.canvas.width * 0.42, l.canvas.height * 0.14, true, 10);
      h(l.canvas.width * 0.42, l.canvas.height * 0.14, false, 40);
      return { held, heldAfter: !!qa.adv.interactionState().picker.heldId, got: qa.cards.state().got };
    });
    assert.equal(r.held, true);
    assert.equal(r.heldAfter, false);
    assert.equal(r.got, 0);
    assert.deepEqual(errors, []);
  }finally{ await context.close(); }
});
