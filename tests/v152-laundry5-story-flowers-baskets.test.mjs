// v152 — therapist requests (4 Dec):
//  A. Level 5 laundry can play the wash-and-hang sequence: fist picks the garment up, open hand puts it down.
//  B. A garment that touches its own-colour basket counts for that basket, even if it also touches another one.
//  C. Level 5 / 6 flowers: bigger flowers, favourite kinds in the middle, a lower and shorter planter.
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
function constSource(name){
  const start = html.indexOf('\nconst ' + name + ' =');
  assert.ok(start >= 0, 'const ' + name + ' exists');
  const end = html.indexOf(';\n', start);
  return html.slice(start + 1, end + 1);
}

let browser;
before(async () => {
  try {
    const { chromium } = await import('playwright');
    browser = await chromium.launch();
  } catch (error) {
    browser = null;
    console.warn('playwright unavailable; v152 browser tests skipped:', error.message);
  }
});
after(async () => { if (browser) await browser.close(); });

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
  await page.waitForTimeout(300);
  return { context, page, errors };
}

const VIEWPORTS = {
  laptop: { width: 1413, height: 653 },
  ipadLandscape: { width: 1180, height: 820 },
  ipadPortrait: { width: 820, height: 1180 },
  tv: { width: 1600, height: 900 },
};

/* ---------------- B. colour baskets ---------------- */

test('B: the held garment asks its own-colour basket first; the other flow and an empty hand keep the list as it is', () => {
  const run = new Function('research', 'zones', 'held', functionSource('laundryZonesOwnBasketFirst') + '\nreturn laundryZonesOwnBasketFirst(zones, held);');
  const zones = ['red', 'blue', 'yellow', 'green'].map(color => ({ id: color, ref: { color } }));
  assert.deepEqual(run({ active: false }, zones, { color: 'blue' }).map(z => z.id), ['blue', 'red', 'yellow', 'green']);
  assert.deepEqual(run({ active: false }, zones, { color: 'green' }).map(z => z.id), ['green', 'red', 'blue', 'yellow']);
  assert.equal(run({ active: false }, zones, undefined), zones, 'nothing held: untouched');
  assert.equal(run({ active: true }, zones, { color: 'blue' }), zones, 'the other flow: untouched');
  assert.equal(run({ active: false }, zones, { color: 'purple' }), zones, 'no basket of that colour: untouched');
  // the basket boxes themselves are the same size as before (nothing is stricter)
  assert.match(functionSource('laundryUpdate'), /laundry\.baskets\.map\(b=>\(\{ id:b\.id, x:b\.x, y:b\.y, w:b\.w\*1\.1, h:b\.h\*1\.2, ref:b \}\)\)/);
});

test('B: a garment released between two baskets, nearer its own, scores in its own basket (tablet landscape and portrait)', { timeout: 120000 }, async (t) => {
  if (!browser) return t.skip('playwright unavailable');
  for (const vp of [VIEWPORTS.ipadLandscape, VIEWPORTS.ipadPortrait]) {
    let result = null;
    for (let tries = 0; tries < 14 && !result; tries++) {
      const { context, page, errors } = await openPage(vp);
      const r = await page.evaluate(async () => {
        const qa = window.__qa;
        qa.startGame({ level: '5', theme: 'laundry', duration: 300, affectedSide: 'right' });
        await new Promise(res => setTimeout(res, 250));
        window.requestAnimationFrame = () => 0;
        const parse = () => {
          const text = window.render_game_to_text();
          const g = (text.match(/garments=([^\n]*)/) || [])[1] || '';
          const b = (text.match(/baskets=([^\n]*)/) || [])[1] || '';
          const gm = g.split(' | ')[0].match(/^(red|blue|yellow|green)(.*)@(-?\d+),(-?\d+)/);
          const bs = b.split(' | ').map(s => { const m = s.match(/^(\w+)@(-?\d+),(-?\d+)/); return { color: m[1], x: +m[2], y: +m[3] }; });
          return { g: gm && { color: gm[1], x: +gm[3], y: +gm[4] }, bs,
            correct: +((text.match(/correct=(\d+)/) || [])[1]), wrong: +((text.match(/wrong=(\d+)/) || [])[1]) };
        };
        const s0 = parse();
        if (!s0.g || s0.g.color === s0.bs[0].color) return { skip: true };
        const step = (x, y, grasp, n) => { for (let i = 0; i < n; i++) { qa.setHandAt(x, y, grasp, !grasp); window.advanceTime(33, 1); } };
        step(s0.g.x, s0.g.y, false, 30); step(s0.g.x, s0.g.y, true, 30);
        const own = s0.bs.find(b => b.color === s0.g.color), first = s0.bs[0];
        const px = first.x + (own.x - first.x) * 0.60, py = first.y + (own.y - first.y) * 0.60;
        for (let i = 1; i <= 20; i++) step(s0.g.x + (px - s0.g.x) * i / 20, s0.g.y + (py - s0.g.y) * i / 20, true, 2);
        step(px, py, true, 10); step(px, py, false, 40);
        const s2 = parse();
        return { garment: s0.g.color, first: first.color, correct: s2.correct, wrong: s2.wrong };
      });
      await context.close();
      assert.deepEqual(errors, []);
      if (!r.skip) result = r;
    }
    assert.ok(result, 'found a garment whose colour is not the first basket');
    assert.equal(result.correct, 1, `${vp.width}x${vp.height}: ${result.garment} garment counted as correct`);
    assert.equal(result.wrong, 0, `${vp.width}x${vp.height}: not sent to the ${result.first} basket`);
  }
});

/* ---------------- C. flowers ---------------- */

test('C: patient flower order keeps the favourite kinds in the middle and the orange ones at the two ends', () => {
  const kinds = new Function(constSource('FLOWER_KINDS') + '\nreturn FLOWER_KINDS;')();
  const nameOf = key => kinds.find(k => k.key === key).name;
  const order = new Function(constSource('FLOWERS_PATIENT_ORDER') + '\n' + constSource('FLOWERS_PATIENT_ORDER_TALL') + '\n' +
    functionSource('flowersPatientOrder') + '\nreturn { wide:FLOWERS_PATIENT_ORDER, tall:FLOWERS_PATIENT_ORDER_TALL, f:flowersPatientOrder };')();
  const wide = order.wide.map(nameOf);
  assert.equal(new Set(order.wide).size, 8);
  assert.equal(new Set(order.tall).size, 8);
  assert.ok(/橙/.test(wide[0]) && /橙/.test(wide[7]), 'orange kinds sit at the two ends: ' + wide.join(' '));
  assert.deepEqual(wide, ['橙玫瑰', '黃菊花', '紅玫瑰', '百合', '蘭花', '粉玫瑰', '雛菊', '橙菊花']);
  for (const fav of ['百合', '蘭花']) assert.ok([3, 4].includes(wide.indexOf(fav)), fav + ' is in the middle pair');
  assert.ok(wide.slice(1, 7).includes('雛菊'), 'the daisy is still shown when only six fit');
  assert.deepEqual(order.tall.slice(0, 4).map(nameOf), ['黃菊花', '百合', '蘭花', '雛菊']);
  assert.ok(wide.slice(1, 7).every(n => !/橙/.test(n)), 'the middle six (tablet landscape) have no orange kind');
  // portrait: the top row (nearest the planter, least reach) has no orange kind
  assert.ok(order.tall.slice(0, 4).map(nameOf).every(n => !/橙/.test(n)));
  // a batch missing some kinds still comes back complete
  const batch = kinds.slice(0, 5);
  assert.equal(order.f(batch, false).length, 5);
  // the catalogue order itself is untouched (other screens rely on it)
  assert.deepEqual(kinds.slice(0, 8).map(k => k.key), ['v75f_01', 'v75f_02', 'v75f_03', 'v75f_04', 'v75f_05', 'v75f_06', 'v75f_07', 'v75f_08']);
});

test('C: only the Level 5 / 6 patient screens change; the other layout keeps its old numbers', () => {
  const setup = functionSource('flowersSetup');
  assert.match(setup, /const patientLarge = isPatientVisualCueMode\(\);/);
  assert.match(setup, /const ordered = patientLarge \? flowersPatientOrder\(batch, portrait\) : batch;/);
  assert.match(setup, /y:patientLarge \? trayTop-potGap-vaseH\*0\.5 : ch-size\*1\.30-vaseH\*0\.5,/);
  const zone = functionSource('flowerVaseZone');
  assert.match(zone, /w:vase\.w\*1\.16, h:vase\.h\*0\.82,/, 'old drop box kept for the other layout');
});

// what v151 measured on the same four screens (centre of the palette row(s), drop box top/bottom, flower size).
// In v151 the held flower's radius was half the flower size.
const BEFORE = {
  laptop: { size: 161, zoneTop: 230, zoneBottom: 364, rowY: [545], potShare: 0.25 },
  ipadLandscape: { size: 177, zoneTop: 289, zoneBottom: 457, rowY: [702], potShare: 0.25 },
  ipadPortrait: { size: 147, zoneTop: 416, zoneBottom: 658, rowY: [902, 1081], potShare: 0.25 },
  tv: { size: 180, zoneTop: 317, zoneBottom: 502, rowY: [780], potShare: 0.25 },
};

for (const level of ['5', '67']) {
  test(`C: Level ${level === '5' ? 5 : 6} flowers are bigger, the planter is short, and reaching the drop box is no harder than before`, { timeout: 120000 }, async (t) => {
    if (!browser) return t.skip('playwright unavailable');
    for (const [name, vp] of Object.entries(VIEWPORTS)) {
      const { context, page, errors } = await openPage(vp);
      const s = await page.evaluate(async (lv) => {
        const qa = window.__qa;
        qa.startGame({ level: lv, theme: 'flowers', level6Task: 'flowers', duration: 300, affectedSide: 'right' });
        await new Promise(res => setTimeout(res, 600));
        const cv = document.getElementById('gameCanvas');
        return Object.assign({ cw: cv.width, ch: cv.height }, qa.flowers.state());
      }, level);
      await context.close();
      assert.deepEqual(errors, []);
      const b = BEFORE[name], box = s.box, tag = `Level ${level} ${name}`;
      assert.ok(box.size >= b.size * 1.1, `${tag}: flowers at least 10% bigger (${box.size} vs ${b.size})`);
      assert.ok(box.potH <= s.ch * 0.16, `${tag}: planter at most 16% of the height (${box.potH}/${s.ch})`);
      assert.ok(box.zoneTop <= b.zoneTop, `${tag}: drop box starts no lower than before (${box.zoneTop} vs ${b.zoneTop})`);
      assert.ok(box.zoneBottom >= b.zoneBottom - 2 || box.zoneBottom >= box.potTop, `${tag}: drop box still covers the planter`);
      assert.ok(box.zoneBottom - box.zoneTop >= (b.zoneBottom - b.zoneTop), `${tag}: drop box is at least as tall as before`);
      // highest hand position that still counts: no lower than before
      assert.ok(box.zoneTop - box.heldR <= b.zoneTop - b.size * 0.5 + 1, `${tag}: the top of the usable range is no lower (${box.zoneTop - box.heldR} vs ${Math.round(b.zoneTop - b.size * 0.5)})`);
      const rows = [...new Set(s.palette.map(p => p.y))].sort((x, y) => x - y);
      assert.equal(rows.length, b.rowY.length, `${tag}: same number of rows`);
      rows.forEach((y, i) => {
        // lift needed = from the palette row up to the lowest point where the held flower touches the drop box
        const liftNow = y - (box.zoneBottom + box.heldR), liftBefore = b.rowY[i] - (b.zoneBottom + b.size * 0.5);
        assert.ok(liftNow <= liftBefore + 1, `${tag} row ${i + 1}: lift ${Math.round(liftNow)}px, before ${Math.round(liftBefore)}px`);
        assert.ok(y < b.rowY[i], `${tag} row ${i + 1}: flowers sit higher on screen (${y} vs ${b.rowY[i]}), away from the bottom edge of the camera view`);
        assert.ok(y + box.size * 0.5 <= s.ch + 2, `${tag} row ${i + 1}: flowers are not cut by the bottom edge`);
      });
      // nothing overlaps: palette tops stay below the planter
      assert.ok(rows[0] - box.size * 0.5 >= box.potTop + box.potH - 2, `${tag}: flowers do not cover the planter`);
      const names = s.palette.map(p => p.name);
      if (name === 'ipadLandscape') {
        assert.equal(names.length, 6);
        assert.ok(names.every(n => !/橙/.test(n)), `${tag}: the six shown have no orange kind (${names.join(' ')})`);
      } else {
        assert.equal(names.length, 8);
      }
    }
  });
}

test('C: Level 5 — every flower on the laptop screen can be picked with a fist and put into the planter by opening the hand', { timeout: 120000 }, async (t) => {
  if (!browser) return t.skip('playwright unavailable');
  for (const vp of [VIEWPORTS.laptop, VIEWPORTS.ipadPortrait]) {
    const { context, page, errors } = await openPage(vp);
    const r = await page.evaluate(async () => {
      const qa = window.__qa;
      qa.startGame({ level: '5', theme: 'flowers', duration: 300, affectedSide: 'right' });
      await new Promise(res => setTimeout(res, 600));
      window.requestAnimationFrame = () => 0;
      const step = (x, y, g, n) => { for (let i = 0; i < n; i++) { qa.setHandAt(x, y, g, !g); window.advanceTime(33, 1); } };
      const s0 = qa.flowers.state(); const out = [];
      for (let k = 0; k < s0.palette.length; k++) {
        const p = s0.palette[k], before = qa.flowers.state().placed;
        const tx = s0.vase.x + (k / 7 - 0.5) * 300, ty = s0.box.zoneBottom - 12;   // just inside the lower edge of the drop box
        step(p.x, p.y, false, 30); step(p.x, p.y, true, 30);
        for (let i = 1; i <= 15; i++) step(p.x + (tx - p.x) * i / 15, p.y + (ty - p.y) * i / 15, true, 2);
        step(tx, ty, true, 8); step(tx, ty, false, 45);
        out.push(qa.flowers.state().placed - before);
      }
      return { out, wrong: qa.state().wrongCount };
    });
    await context.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(r.out, [1, 1, 1, 1, 1, 1, 1, 1], `${vp.width}x${vp.height}: all eight placed`);
    assert.equal(r.wrong, 0);
  }
});

/* ---------------- A. Level 5 wash-and-hang ---------------- */

test('A: the choice is a therapist setting, defaults to colour baskets, and exists only for Level 5 laundry', () => {
  assert.match(html, /laundry5Story:\s*false/);
  const choice = functionSource('isLaundry5PlayChoice');
  assert.ok(choice.includes("state.level==='5'") || choice.includes("state.level === '5'"));
  assert.ok(choice.includes("'laundry'") && choice.includes('!research.active'));
  assert.match(functionSource('isLaundryStory5Game'), /isLaundry5PlayChoice\(\)\s*&&\s*state\.laundry5Story/);
  // the Level 6 peg game is defined exactly as before
  assert.match(functionSource('isLaundryCarryStoryGame'), /isLaundryPegStoryGame\(\) \|\| isLaundryStory5Game\(\)/);
  // card lives in the advanced (therapist) section
  const adv = html.indexOf('進階設定（治療師用）'), card = html.indexOf('id="laundry5PlayCard"');
  assert.ok(adv > 0 && card > adv, 'card is inside the advanced section');
  assert.match(html, /data-laundry5-play="colour"[\s\S]{0,200}同色衫籃（預設）/);
  assert.match(html, /data-laundry5-play="story"[\s\S]{0,200}洗衫晾衫/);
});

test('A: settings card shows only for Level 5 laundry and switches the rules page', { timeout: 120000 }, async (t) => {
  if (!browser) return t.skip('playwright unavailable');
  const { context, page, errors } = await openPage(VIEWPORTS.laptop);
  const r = await page.evaluate(async () => {
    const qa = window.__qa, wait = ms => new Promise(res => setTimeout(res, ms));
    const card = () => { const el = document.getElementById('laundry5PlayCard'); return !!el && !el.hidden && getComputedStyle(el).display !== 'none'; };
    const out = {};
    qa.selectLevel('5'); await wait(150); qa.selectActivity('laundry'); await wait(150);
    out.level5Laundry = card();
    out.defaultText = document.getElementById('preview-laundry5-play').textContent;
    document.querySelector('#laundry5PlayOptions [data-laundry5-play="story"]').click(); await wait(100);
    out.storyText = document.getElementById('preview-laundry5-play').textContent;
    out.storyState = qa.state().laundry5Story;
    qa.showRules(); await wait(200);
    out.rules = document.getElementById('rulesScreen') ? document.getElementById('rulesScreen').innerText : document.body.innerText;
    qa.showScreen('start'); await wait(100);
    document.querySelector('#laundry5PlayOptions [data-laundry5-play="colour"]').click(); await wait(100);
    out.backState = qa.state().laundry5Story;
    qa.selectActivity('flowers'); await wait(150); out.level5Flowers = card();
    qa.selectLevel('3'); await wait(150); qa.selectActivity('laundry'); await wait(150); out.level3Laundry = card();
    return out;
  });
  await context.close();
  assert.deepEqual(errors, []);
  assert.equal(r.level5Laundry, true);
  assert.equal(r.defaultText, '同色衫籃');
  assert.equal(r.storyText, '洗衫晾衫');
  assert.equal(r.storyState, true);
  for (const line of ['洗衫晾衫', '揸拳頭，攞起件衫', '擺去着燈嗰度', '打開隻手，放低']) assert.ok(r.rules.includes(line), 'rules page shows: ' + line);
  assert.equal(r.backState, false);
  assert.equal(r.level5Flowers, false, 'hidden for another Level 5 game');
  assert.equal(r.level3Laundry, false, 'hidden for Level 3');
});

test('A: default Level 5 laundry is still the colour-basket game; Level 6 peg laundry is not switched', { timeout: 60000 }, async (t) => {
  if (!browser) return t.skip('playwright unavailable');
  const { context, page, errors } = await openPage(VIEWPORTS.laptop);
  const r = await page.evaluate(async () => {
    const qa = window.__qa, wait = ms => new Promise(res => setTimeout(res, ms));
    qa.startGame({ level: '5', theme: 'laundry', duration: 300, affectedSide: 'right' }); await wait(300);
    const a = { story: qa.state().laundry5Story, baskets: /baskets=/.test(window.render_game_to_text()) };
    qa.startGame({ level: '67', theme: 'peg_laundry', level6Task: 'peg', duration: 300, affectedSide: 'right' }); await wait(300);
    const b = { story5: qa.laundryPeg.state().story5 };
    return { a, b };
  });
  await context.close();
  assert.deepEqual(errors, []);
  assert.equal(r.a.story, false);
  assert.equal(r.a.baskets, true, 'baskets are on screen');
  assert.ok(!r.b.story5, 'Level 6 is not in the Level 5 mode');
});

test('A: one whole round with fist-to-pick and open-to-place; opening in the wrong place only sends the garment back', { timeout: 240000 }, async (t) => {
  if (!browser) return t.skip('playwright unavailable');
  const { context, page, errors } = await openPage(VIEWPORTS.laptop);
  await page.evaluate(async () => {
    const qa = window.__qa;
    qa.startGame({ level: '5', theme: 'laundry', laundry5Story: true, duration: 900, affectedSide: 'right' });
    await new Promise(res => setTimeout(res, 600));
    window.requestAnimationFrame = () => 0;
    window.__h = (x, y, g, n) => { for (let i = 0; i < n; i++) { qa.setHandAt(x, y, g, !g); window.advanceTime(33, 1); } return qa.laundryPeg.state(); };
    // patient screens keep the words off the play area; the current instruction is kept on the bar as a key
    window.__bar = () => { try { return JSON.parse(document.getElementById('statusBar').dataset.actionRenderKey)[3]; } catch (e) { return ''; } };
  });
  let reps = 0, wrongChecked = false, finished = false; const actions = new Set(); const prompts = new Set();
  for (let k = 0; k < 500 && !finished; k++) {
    const st = await page.evaluate(() => { const s = window.__qa.laundryStory.state(); return { anim: s.anim, step: s.step, rounds: s.rounds, pts: window.__qa.laundryPeg.points() }; });
    if (st.rounds >= 1) { finished = true; break; }
    if (!st.pts || !st.pts.dst || st.anim !== 'idle' || !st.step || st.step.kind !== 'rep') {
      await page.evaluate(() => { const c = document.getElementById('gameCanvas'); window.__h(c.width * 0.5, c.height * 0.6, false, 10); });
      continue;
    }
    const r = await page.evaluate(({ pts, doWrong }) => {
      const o = {};
      window.__h(Math.max(60, pts.src.x - 260), pts.src.y - 40, false, 30); o.pFar = window.__bar();   // the last contact is remembered for a moment
      window.__h(pts.src.x, pts.src.y, false, 14); o.pHover = window.__bar();
      o.openOnly = window.__h(pts.src.x, pts.src.y, false, 20).carrying;      // an open hand resting on the garment never picks it up
      o.picked = window.__h(pts.src.x, pts.src.y, true, 14).carrying;
      if (doWrong) {
        const wx = (pts.src.x + pts.dst.x) / 2, wy = Math.max(60, Math.min(pts.src.y, pts.dst.y) - pts.reach * 2.6);
        window.__h(wx, wy, true, 8);
        const before = { score: window.__qa.laundryPeg.state().score, wrong: window.__qa.state().wrongCount, backs: window.__qa.laundryPeg.state().backs };
        const afterState = window.__h(wx, wy, false, 30);
        o.wrong = { carrying: afterState.carrying, placed: afterState.placed, backs: afterState.backs - before.backs,
          scoreSame: afterState.score === before.score, wrongSame: window.__qa.state().wrongCount === before.wrong };
        window.__h(pts.src.x, pts.src.y, false, 14);
        o.rePicked = window.__h(pts.src.x, pts.src.y, true, 14).carrying;
      }
      const placedBefore = window.__qa.laundryPeg.state().placed;
      for (let i = 1; i <= 8; i++) window.__h(pts.src.x + (pts.dst.x - pts.src.x) * i / 8, pts.src.y + (pts.dst.y - pts.src.y) * i / 8, true, 2);
      o.pCarry = (window.__h((pts.src.x + pts.dst.x) / 2, (pts.src.y + pts.dst.y) / 2, true, 4), window.__bar());
      o.heldAtTarget = window.__h(pts.dst.x, pts.dst.y, true, 40).carrying;    // a closed hand waiting at the target is not placed for it
      o.pAtTarget = window.__bar();
      const end = window.__h(pts.dst.x, pts.dst.y, false, 20);
      o.placed = end.placed - placedBefore; o.carryingAfter = end.carrying;
      return o;
    }, { pts: st.pts, doWrong: !wrongChecked });
    reps++; actions.add(st.step.action);
    [r.pFar, r.pHover, r.pCarry, r.pAtTarget].forEach(p => prompts.add(p));
    assert.equal(r.openOnly, false, `rep ${reps}: open hand does not pick up`);
    assert.equal(r.picked, true, `rep ${reps}: fist picks up`);
    assert.equal(r.heldAtTarget, true, `rep ${reps}: still held while the hand stays closed at the target`);
    assert.equal(r.placed, 1, `rep ${reps}: opening the hand at the target places it`);
    assert.equal(r.carryingAfter, false);
    if (r.wrong) {
      wrongChecked = true;
      assert.deepEqual(r.wrong, { carrying: false, placed: r.wrong.placed, backs: 1, scoreSame: true, wrongSame: true }, 'wrong-place release: garment goes back, no score change, no mistake counted');
      assert.equal(r.rePicked, true, 'the garment can be picked up again straight away');
    }
  }
  const fin = await page.evaluate(() => { const s = window.__qa.laundryStory.state(); return { rounds: s.rounds, wrong: window.__qa.state().wrongCount, score: window.__qa.state().score, said: window.__said.slice() }; });
  await context.close();
  assert.deepEqual(errors, []);
  assert.ok(finished && fin.rounds >= 1, 'one whole round finished');
  assert.equal(reps, 24, '24 garments moved in one round');
  assert.equal(fin.wrong, 0);
  assert.equal(fin.score, 240);
  assert.ok(actions.size >= 4, 'several stages played: ' + [...actions].join(','));
  for (const p of ['隻手去着燈嗰度', '揸拳頭', '擺去着燈嗰度', '打開隻手']) assert.ok(prompts.has(p), 'prompt shown: ' + p + ' (saw ' + [...prompts].join(' | ') + ')');
  // one short command at a time, and nothing asks the patient to wait or to grip harder
  assert.ok(fin.said.every(s => !/等一等|揸實|停一停/.test(s)), 'spoken lines: ' + fin.said.join(' | '));
});

/* ---------------- D. carried laundry story: pick up near the middle, place toward the affected side ---------------- */

async function playLaundryRound(page, side){
  return page.evaluate(async (side) => {
    const qa = window.__qa;
    qa.startGame({ level: '5', theme: 'laundry', laundry5Story: true, duration: 900, affectedSide: side });
    await new Promise(res => setTimeout(res, 600));
    window.requestAnimationFrame = () => 0;
    const h = (x, y, g, n) => { for (let i = 0; i < n; i++) { qa.setHandAt(x, y, g, !g); window.advanceTime(33, 1); } return qa.laundryPeg.state(); };
    const c = document.getElementById('gameCanvas'), steps = [];
    for (let guard = 0; guard < 300; guard++) {
      const ls = qa.laundryStory.state();
      if (ls.rounds >= 1 || ls.ended) break;
      if (!ls.step) { h(c.width * 0.5, c.height * 0.6, false, 4); continue; }
      if (ls.step.kind === 'scene') { h(c.width * 0.5, c.height * 0.6, false, 2); qa.laundryStory.skipScene(); continue; }
      if (ls.anim !== 'idle') { qa.laundryStory.finishAnim(); h(c.width * 0.5, c.height * 0.6, false, 2); continue; }
      const pts = qa.laundryPeg.points(), lay = qa.laundryPeg.layout();
      if (!pts || !pts.dst) { h(c.width * 0.5, c.height * 0.6, false, 4); continue; }
      h(pts.src.x, pts.src.y, false, 14);
      const picked = h(pts.src.x, pts.src.y, true, 14).carrying;
      for (let i = 1; i <= 6; i++) h(pts.src.x + (pts.dst.x - pts.src.x) * i / 6, pts.src.y + (pts.dst.y - pts.src.y) * i / 6, true, 2);
      h(pts.dst.x, pts.dst.y, true, 6);
      const before = qa.laundryPeg.state().placed;
      const placed = h(pts.dst.x, pts.dst.y, false, 20).placed - before;
      steps.push({ action: ls.step.action, k: ls.step.k, src: pts.src, dst: pts.dst, picked, placed, slots: lay.slots, hangH: lay.hangH, flip: lay.flip });
    }
    const ls = qa.laundryStory.state();
    return { cw: c.width, ch: c.height, steps, rounds: ls.rounds, wrong: qa.state().wrongCount, score: qa.state().score };
  }, side);
}

test('D: every carry starts near the middle and goes toward the affected side (right side, four screens)', { timeout: 240000 }, async (t) => {
  if (!browser) return t.skip('playwright unavailable');
  for (const [name, vp] of Object.entries(VIEWPORTS)) {
    const { context, page, errors } = await openPage(vp);
    const r = await playLaundryRound(page, 'right');
    await context.close();
    assert.deepEqual(errors, []);
    assert.equal(r.steps.length, 24, name + ': 24 garments moved');
    assert.ok(r.rounds >= 1 && r.wrong === 0 && r.score === 240, name + ': whole round, no mistake counted');
    const cw = r.cw, oldSlotW = cw * 0.92 / 4 * 0.86;
    for (const s of r.steps) {
      const tag = `${name} ${s.action} ${s.k}`;
      assert.ok(s.picked && s.placed === 1, tag + ': picked and placed');
      assert.equal(s.flip, false);
      assert.ok(s.src.x >= cw * 0.29, tag + ': picked up near the middle, never at the far unaffected edge (' + Math.round(s.src.x / cw * 100) + '%)');
      assert.ok(s.dst.x >= s.src.x - cw * 0.07, tag + ': never carried back across toward the unaffected side');
      if (['load', 'unload', 'store'].includes(s.action)) assert.ok(s.dst.x >= s.src.x + cw * 0.15, tag + ': a clear outward carry');
      assert.ok(s.dst.x <= cw * 0.93 && s.src.x <= cw * 0.93, tag + ': not at the very edge of the camera picture');
      // places on the pole keep their old pick-up / put-down size although they sit closer together
      if (s.action === 'hang') assert.ok(Math.abs(s.dst.r - Math.min(oldSlotW, s.hangH) * 0.55) < 0.5, tag + ': put-down area not smaller');
      if (s.action === 'collect') assert.ok(Math.abs(s.src.r - Math.min(oldSlotW, s.hangH) * 0.55) < 0.5, tag + ': pick-up area not smaller');
    }
    const hang = r.steps.filter(s => s.action === 'hang'), collect = r.steps.filter(s => s.action === 'collect');
    assert.ok(hang.every(s => s.src.x <= cw * 0.40), name + ': hanging basket waits just on the unaffected side of the middle');
    assert.ok(collect.every(s => s.dst.x >= cw * 0.78), name + ': after drying the basket waits on the affected side');
  }
});

test('D: left affected side gets the same layout the other way round (Level 5 and Level 6)', { timeout: 240000 }, async (t) => {
  if (!browser) return t.skip('playwright unavailable');
  const right = await (async () => { const o = await openPage(VIEWPORTS.laptop); const r = await playLaundryRound(o.page, 'right'); await o.context.close(); return r; })();
  const { context, page, errors } = await openPage(VIEWPORTS.laptop);
  const left = await playLaundryRound(page, 'left');
  assert.equal(left.steps.length, 24);
  assert.ok(left.rounds >= 1 && left.wrong === 0 && left.score === 240);
  left.steps.forEach((s, i) => {
    const m = right.steps[i];
    assert.equal(s.flip, true);
    assert.ok(Math.abs(s.src.x - (left.cw - m.src.x)) < 0.5 && Math.abs(s.dst.x - (left.cw - m.dst.x)) < 0.5, `${s.action} ${s.k}: mirror image of the right-side layout`);
    assert.ok(Math.abs(s.src.y - m.src.y) < 0.5 && Math.abs(s.src.r - m.src.r) < 0.5 && Math.abs(s.dst.r - m.dst.r) < 0.5, 'same heights and same sizes');
    assert.ok(s.dst.x <= s.src.x + left.cw * 0.07, `${s.action} ${s.k}: carried toward the left`);
  });
  // Level 6 clothes-peg version shares the layout
  const peg = await page.evaluate(async () => {
    const qa = window.__qa, out = {};
    for (const side of ['right', 'left']) {
      qa.startGame({ level: '67', level6Task: 'peg', duration: 900, affectedSide: side });
      await new Promise(res => setTimeout(res, 300));
      for (let i = 0; i < 40 && qa.laundryStory.state().step && qa.laundryStory.state().step.kind === 'scene'; i++) qa.laundryStory.skipScene();
      out[side] = { story: qa.laundryPeg.state().story, pts: qa.laundryPeg.points(), flip: qa.laundryPeg.layout().flip, cw: qa.laundryPeg.layout().cw };
    }
    return out;
  });
  await context.close();
  assert.deepEqual(errors, []);
  assert.equal(peg.right.story, true);
  assert.equal(peg.right.flip, false); assert.equal(peg.left.flip, true);
  assert.ok(peg.right.pts.src.x >= peg.right.cw * 0.29 && peg.right.pts.dst.x > peg.right.pts.src.x + peg.right.cw * 0.15);
  assert.ok(Math.abs(peg.left.pts.src.x - (peg.left.cw - peg.right.pts.src.x)) < 0.5 && Math.abs(peg.left.pts.dst.x - (peg.left.cw - peg.right.pts.dst.x)) < 0.5);
});

test('D: the lift-your-arm laundry story (Level 3 / 4) keeps its own layout', () => {
  assert.match(functionSource('laundryOutwardLayout'), /if\(!isLaundryCarryStoryGame\(\)\) return null;/);
  assert.match(functionSource('laundryCarryFlip'), /return isLaundryCarryStoryGame\(\) && affectedSideSign\(\)<0;/);
  assert.match(functionSource('laundryStoryGeometry'), /return isLaundryCarryStoryGame\(\)\?laundryOutwardApply\(L,cw,\{[^}]*\}\):L;/);
  // detection thresholds and timings are not part of the layout helpers
  for (const fn of ['laundryCarryView', 'laundryOutwardLayout', 'laundryOutwardApply', 'laundryCarryScreenPts'])
    assert.doesNotMatch(functionSource(fn), /picker|GRASP|DWELL|confidence|threshold/i, fn);
});

/* ---------------- release markers ---------------- */

test('v152 release markers', () => {
  const sw = readFileSync(path.join(root, 'service-worker.js'), 'utf8');
  const manifest = readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');
  assert.match(sw, /^const CACHE_VERSION = "fthue-rehab-v152-20261204-laundry5-story-flowers";/);
  assert.match(html, /const LEVEL_APP_BUILD = "v152-20261204-laundry5-story-flowers";/);
  assert.match(manifest, /"start_url": "\.\/index\.html\?build=v152-20261204-laundry5-story-flowers"/);
  assert.match(html, /perf v152 {2}/);
});
