// v153 — therapist request (4 Dec): Level 5 and Level 6 dim sum get a「茶樓」play.
//  The picture is the Level 3 / 4 tea house (round table, four family members, order sheet);
//  the movement is each level's own:
//    Level 5 — fist picks the dim sum up, an opened hand at the family member who asked puts it down.
//    Level 6 — the chopstick tip stays on the dim sum to pick it up and stays at the family member to put it down.
//  It is a choice on the settings page; both games start as before unless it is chosen.
// Nothing here makes a movement harder than before.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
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
    console.warn('playwright unavailable; v153 browser tests skipped:', error.message);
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
};

async function startTea(page, level, side){
  await page.evaluate(async ({ level, side }) => {
    const qa = window.__qa;
    qa.startGame(level === '5'
      ? { level: '5', theme: 'dimsum', dimsumServe: true, duration: 900, affectedSide: side || 'right' }
      : { level: '67', level6Task: 'chopsticks', dimsumServe: true, duration: 900, affectedSide: side || 'right' });
    await new Promise(r => setTimeout(r, 700));
    window.requestAnimationFrame = () => 0;
    window.__h = (x, y, fist, n) => { for (let i = 0; i < n; i++) { qa.setHandAt(x, y, fist, !fist); window.advanceTime(33, 1); } return qa.teaServe.state(); };
    window.__lost = n => { for (let i = 0; i < n; i++) { qa.clearHand(); window.advanceTime(33, 1); } return qa.teaServe.state(); };
    window.__wait = () => { const c = document.getElementById('gameCanvas'); let s = qa.teaServe.state();
      for (let i = 0; i < 400 && s.phase !== 'play'; i++) s = window.__h(c.width * 0.5, c.height * 0.45, false, 1); return s; };
  }, { level, side });
}

/* ---------------- source ---------------- */

test('the tea house play is a choice: off at the start, only for Level 5 dim sum and Level 6 chopsticks, never in the other flow', () => {
  assert.match(html, /\n  dimsumServe: false, \/\/ v153/);
  const choice = functionSource('isDimsumServeChoice');
  assert.match(choice, /if\(research\.active\) return false;/);
  assert.match(choice, /state\.level==='5'&&state\.theme==='dimsum'/);
  assert.match(choice, /state\.level==='67'&&state\.theme==='chopstick_dimsum'/);
  assert.match(functionSource('isTeaServeGame'), /return isDimsumServeChoice\(\)&&state\.dimsumServe===true;/);
  assert.match(functionSource('usesAdvancedThemeModule'), /if\(theme === state\.theme && isTeaServeGame\(\)\) return true;/);
  assert.match(html, /if\(isTeaServeGame\(\)\) advCurrent = 'tea_serve';/);
  // v155: the card sits on the settings page itself, above the advanced (therapist) section
  const adv = html.indexOf('<details class="advanced-settings" id="advancedSettings"'), card = html.indexOf('id="dimsumServeCard"');
  assert.ok(card > 0 && card < adv, 'card is in view, not inside the advanced section');
  assert.match(html, /data-dimsum-serve="classic"[\s\S]{0,120}>點心分類</);   // v154: names from the therapist (Level 6: 飲茶 / 夾點心)
  assert.match(html, /data-dimsum-serve="teahouse"[\s\S]{0,120}飲茶/);
});

test('picking up and putting down use the shared picker as it is; Level 6 chopsticks keeps its own way of working', () => {
  const update = functionSource('teaServeUpdate');
  assert.equal((update.match(/picker\.poll\(/g) || []).length, 2, 'pick-up and carry both go through the shared picker');
  for (const token of ['DWELL_MS', 'GRASP_HOLD_MS', 'PREP_OPEN_MS', 'DROP_DWELL_MS', 'CONTACT_GRACE_MS', 'isStill(', 'landmarks', 'lastGraspScore']) {
    assert.ok(!update.includes(token), 'no timing or hand-shape rule of its own: ' + token);
  }
  assert.match(update, /else if\(out==='__invalid__'\|\|!picker\.heldId\)\{[^\n]*\n\s*T\.carrying=false; T\.lastAt=null; T\.onDst=false; T\.backs\+\+;/);
  assert.ok(!/wrongCount|totalWrong|playWrongSound|showFeedback\(false\)/.test(update), 'a release somewhere else is never marked wrong');
  assert.match(html, /chopsticks:\{\n    id:'chopsticks', theme:'chopstick_dimsum',\n    gameType:'dwell',/);
  // the Level 3 / 4 tea house keeps its own geometry: this play only reads it
  const geo = functionSource('teaServeGeometry');
  assert.match(geo, /const g=yumChaGeometry\(cw,ch\);/);
  assert.ok(!html.includes('TEA_SERVE_LIFT'));
  // the dim sum to pick up stays off the bottom edge
  assert.match(geo, /const lowMax=land\?ch\*0\.895:Math\.min\(g\.sceneBottom-g\.pad\*0\.3,ch\*0\.795\);/);
});

test('one speech bubble above the head; Level 6 has a bowl for each person and single pieces', () => {
  const render = functionSource('teaServeRender');
  assert.equal((render.match(/drawTeaServeBubble\(/g) || []).length, 2, 'the order and the thank-you use the same bubble');
  assert.equal((render.match(/teaServeBubbleBox\(/g) || []).length, 2);
  assert.ok(!/m\.bottom-m\.h\*0\.\d+;?\n?[^\n]*drawTeaServeBubble/.test(render), 'no bubble on the chest any more');
  const box = functionSource('teaServeBubbleBox');
  assert.match(box, /const y=g\.top\+h\/2\+f\*0\.06;/, 'the bubble sits in the row above the heads');
  assert.match(box, /tipY:Math\.max\(y\+h\/2\+f\*0\.30,m\.bottom-m\.h-f\*0\.04\)/, 'the tail ends at the top of the head');
  // bowl: back, then the pieces, then the front of the bowl
  const back = render.indexOf("drawTeaServeBowl(ctx,m.x,m.spotY,g.bowlW,'back')");
  const piece = render.indexOf("teaServePiece(ctx,dd.id,s.x,s.y,pw*pop,'bottom')");
  const front = render.indexOf("drawTeaServeBowl(ctx,m.x,m.spotY,g.bowlW,'front')");
  assert.ok(back > 0 && piece > back && front > piece, 'the piece is drawn between the back and the front of the bowl');
  assert.match(html, /function teaServeBowls\(\)\{ return !isGraspStyleMode\(\); \}/);
  // twelve single pieces, every one a dish of the tea house, every picture in the folder
  const m = html.match(/const TEA_SERVE_PIECES = \[([^\]]+)\];/);
  const ids = m[1].split(',').map(x => x.trim().replace(/'/g, ''));
  assert.equal(ids.length, 12);
  assert.equal(new Set(ids).size, 12);
  for (const id of ids) {
    assert.ok(html.includes("\n  ['" + id + "','"), id + ' is a tea house dish');
    assert.equal(existsSync(path.join(root, 'img/dimsum_piece', id + '.png')), true, 'img/dimsum_piece/' + id + '.png');
    assert.equal(existsSync(path.join(root, 'img/dimsum', id + '.png')), true);
  }
  assert.deepEqual(readdirSync(path.join(root, 'img/dimsum_piece')).sort(), ids.map(id => id + '.png').sort());
});

for (const [tag, viewport, minFigure] of [['laptop', VIEWPORTS.laptop, 200], ['iPad landscape', VIEWPORTS.ipadLandscape, 0], ['iPad portrait', VIEWPORTS.ipadPortrait, 0]]) {
  test('layout (' + tag + '): bubble clear of every face, bigger family, bowls and pieces in Level 6', { timeout: 240000 }, async (t) => {
    if (!browser) return t.skip('playwright unavailable');
    for (const level of ['5', '67']) {
      const { context, page, errors } = await openPage(viewport);
      await startTea(page, level, 'right');
      const r = await page.evaluate((level) => {
        const qa = window.__qa, out = {};
        out.ch = qa.teaServe.state().ch; out.cw = qa.teaServe.state().cw;
        out.before = qa.teaServe.layout();
        out.order = qa.teaServe.order();
        const o = out.order, grasp = level === '5';
        window.__h(o.x, o.y, false, 14);
        out.picked = window.__h(o.x, o.y, grasp, grasp ? 14 : 70).carrying;
        out.trayWhileCarrying = qa.teaServe.order().tray[qa.teaServe.order().tray.findIndex(x => x && x.dish === o.dish)] || null;
        const tz = { x: o.zone.x, y: o.spot.y - 10 };
        window.__h(tz.x, tz.y, grasp, 8);
        let s = qa.teaServe.state(); for (let i = 0; i < 120 && s.placed === 0; i++) s = window.__h(tz.x, tz.y, false, 1);
        out.placed = s.placed;
        window.__h(tz.x, tz.y + 10, false, 12);
        out.react = qa.teaServe.layout();
        qa.teaServe.skip();
        out.next = qa.teaServe.order();
        return out;
      }, level);
      await context.close();
      assert.deepEqual(errors, []);
      const L = r.before, asker = L.members[r.order.member];
      assert.equal(L.bowls, level === '67');
      // the bubble and its tail end above the top of the head of the one who asked, and above every head
      assert.ok(L.bubble, 'an order bubble is shown');
      assert.ok(L.bubble.y + L.bubble.h / 2 <= asker.top + 0.5, 'bubble box above the head');
      assert.ok(L.bubble.tipY <= asker.top + 0.5, 'tail ends at the top of the head');
      for (const m of L.members) assert.ok(L.bubble.y + L.bubble.h / 2 <= m.top + 0.5);
      assert.ok(L.bubble.x - L.bubble.w / 2 >= 0 && L.bubble.x + L.bubble.w / 2 <= L.sw + 1, 'bubble inside the scene');
      assert.ok(L.bubble.y - L.bubble.h / 2 >= L.top - 1, 'bubble below the buttons at the top');
      // bigger family and dim sum than the first version (laptop: 174 px people, 70 px baskets)
      const scale = r.cw / viewport.width;
      if (minFigure) {
        assert.ok(L.fh / scale >= minFigure, 'people are bigger: ' + (L.fh / scale).toFixed(0));
        assert.ok(L.r / scale >= 80, 'baskets are bigger: ' + (L.r / scale).toFixed(0));
        assert.ok(L.tableTop / r.ch >= 0.46, 'the table starts lower, so it takes less of the screen');
      }
      assert.ok((L.y + L.r) / r.ch <= (viewport.width >= viewport.height ? 0.90 : 0.80), 'not at the bottom edge');
      // the baskets on the turntable start below the places in front of the family
      for (const m of L.members) assert.ok(L.y - L.r >= m.placeBottom - 0.5);
      assert.equal(r.picked, true);
      assert.equal(r.placed, 1);
      // one dim sum at a time: only the one that was asked for is on the turntable, in the middle; the next one comes after it is served
      assert.equal(r.order.tray.length, 1);
      assert.equal(r.order.tray[0].dish, r.order.dish);
      assert.ok(Math.abs(r.order.tray[0].x - r.order.x) < 0.5 && Math.abs(r.order.x - L.sw / 2) <= L.sw * 0.06, 'the one dim sum is in the middle');
      assert.ok(r.next && r.next.tray.length === 1 && r.next.tray[0].dish === r.next.dish, 'after serving, the next one alone is on the turntable');
      // the thank-you bubble is above the head too
      assert.ok(r.react.bubble && r.react.bubble.y + r.react.bubble.h / 2 <= r.react.members[r.order.member].top + 0.5);
      const d = r.react.delivered[0], who = r.react.members[d.member];
      assert.equal(d.member, r.order.member);
      if (level === '67') {
        assert.ok(L.pieceReady.every(Boolean), 'single-piece pictures are loaded');
        assert.ok(r.trayWhileCarrying, 'the basket stays on the turntable: only one piece is taken');
        // the bottom of the piece is inside the mouth of the bowl: it sits in the bowl
        assert.ok(Math.abs(d.x - who.x) <= r.react.bowlW * 0.5);
        assert.ok(d.y >= who.spotY && d.y <= who.spotY + r.react.bowlW * 0.17, 'piece touches the bowl');
      } else {
        assert.ok(Math.abs(d.x - who.x) <= r.react.ds * 0.5 && d.y > who.edge && d.y < who.placeBottom, 'basket on the table in front of the person');
      }
    }
  });
}

test('one order at a time, in plain words', () => {
  assert.ok(html.includes('const TEA_SERVE_TRAY = 1,'), 'one dim sum on the turntable at a time');
  assert.match(html, /const TEA_SERVE_NAMES = \[\['婆婆','Grandma'\],\['公公','Grandpa'\],\['媽媽','Mum'\],\['弟弟','The boy'\]\];/);
  const prompt = functionSource('teaServePromptText');
  for (const text of ['打開隻手', '等一等', '揸拳頭', '擺去', '夾去', '筷子尖指住']) assert.ok(prompt.includes(text), text);
  assert.ok(!/停一停|揸實|啦|喇/.test(prompt));
  const lines = functionSource('plainStartLines');
  assert.match(lines, /if\(isTeaServeGame\(\)\) return \['睇邊個想食乜', '筷子尖指住點心，等一等', '夾去佢度，等一等'\];/);
  assert.match(lines, /\? \['睇邊個想食乜', '揸拳頭，攞起點心', '擺去佢度，打開隻手'\]/);
  assert.match(lines, /: \['揸拳頭，攞起點心', '擺去同款嗰籠', '打開隻手，放低'\];/, 'the usual Level 5 dim sum words are unchanged');
});

test('the new start lines and in-game sentences have English', () => {
  const loc = readFileSync(path.join(root, 'localization.js'), 'utf8');
  for (const line of ['睇邊個想食乜', '揸拳頭，攞起點心', '擺去佢度，打開隻手', '筷子尖指住點心，等一等', '夾去佢度，等一等', '打開隻手', '等一等', '揸拳頭', '拿起點心，送到想食的家人面前。']) {
    assert.ok(loc.includes("'" + line + "':'"), 'English entry: ' + line);
  }
  const prompt = functionSource('teaServePromptText');
  assert.match(prompt, /dealText\(\(grasp\?'擺去':'夾去'\)\+who\+'度','Take it to '\+whoEn\)/);
  assert.match(prompt, /dealText\(\(grasp\?'攞':'筷子尖指住'\)\+w\.dish\.zh,/);
  assert.match(functionSource('teaServeOrderText'), /dealText\('我想食'\+w\.dish\.zh,'I would like '\+w\.dish\.en\)/);
  assert.ok(html.includes('const TEA_SERVE_BUBBLE_FONT = 1.3;'), 'bigger words in the speech bubble');
});

/* ---------------- settings ---------------- */

test('settings card: shown for Level 5 dim sum and Level 6 chopsticks only; choosing it changes the rules page', { timeout: 120000 }, async (t) => {
  if (!browser) return t.skip('playwright unavailable');
  const { context, page, errors } = await openPage(VIEWPORTS.laptop);
  const r = await page.evaluate(async () => {
    const qa = window.__qa, wait = ms => new Promise(res => setTimeout(res, ms));
    const shown = id => { const el = document.getElementById(id); return !!el && !el.hidden && getComputedStyle(el).display !== 'none'; };
    const rules = () => (document.getElementById('rulesContent') || document.body).innerText;
    const out = {};
    qa.selectLevel('5'); await wait(150); qa.selectActivity('dimsum'); await wait(150);
    out.level5Dimsum = shown('dimsumServeCard');
    out.defaultText = document.getElementById('preview-dimsum-serve').textContent;
    out.defaultState = qa.state().dimsumServe;
    qa.showRules(); await wait(200); out.rulesDefault5 = rules(); qa.showScreen('start'); await wait(100);
    document.querySelector('#dimsumServeOptions [data-dimsum-serve="teahouse"]').click(); await wait(100);
    out.teaText = document.getElementById('preview-dimsum-serve').textContent;
    out.teaState = qa.state().dimsumServe;
    qa.showRules(); await wait(200); out.rulesTea5 = rules(); qa.showScreen('start'); await wait(100);
    qa.selectActivity('flowers'); await wait(150); out.level5Flowers = shown('dimsumServeCard');
    qa.selectLevel('3'); await wait(150); qa.selectActivity('dimsum'); await wait(150); out.level3Dimsum = shown('dimsumServeCard');
    qa.selectLevel('67'); await wait(150); qa.selectActivity('chopstick_dimsum'); await wait(150);
    out.level6Chopsticks = shown('dimsumServeCard');
    out.level6DifficultyHiddenWhenTea = !shown('dimsumDifficultyCard');
    qa.showRules(); await wait(200); out.rulesTea6 = rules(); qa.showScreen('start'); await wait(100);
    document.querySelector('#dimsumServeOptions [data-dimsum-serve="classic"]').click(); await wait(100);
    out.backState = qa.state().dimsumServe;
    out.level6DifficultyBack = shown('dimsumDifficultyCard');
    qa.showRules(); await wait(200); out.rulesDefault6 = rules(); qa.showScreen('start'); await wait(100);
    qa.selectActivity('peg_laundry'); await wait(150); out.level6Peg = shown('dimsumServeCard');
    return out;
  });
  await context.close();
  assert.deepEqual(errors, []);
  assert.equal(r.level5Dimsum, true);
  assert.equal(r.defaultText, '點心分類');
  assert.equal(r.defaultState, false);
  assert.ok(r.rulesDefault5.includes('擺去同款嗰籠'), 'Level 5 rules page as before until the choice is made');
  assert.equal(r.teaText, '飲茶');
  assert.equal(r.teaState, true);
  for (const line of ['睇邊個想食乜', '揸拳頭，攞起點心', '擺去佢度，打開隻手']) assert.ok(r.rulesTea5.includes(line), 'Level 5 rules page shows: ' + line);
  assert.equal(r.level5Flowers, false, 'hidden for another Level 5 game');
  assert.equal(r.level3Dimsum, false, 'hidden for Level 3');
  assert.equal(r.level6Chopsticks, true);
  assert.equal(r.level6DifficultyHiddenWhenTea, true, 'no difficulty to pick in the tea house play');
  for (const line of ['睇邊個想食乜', '筷子尖指住點心，等一等', '夾去佢度，等一等']) assert.ok(r.rulesTea6.includes(line), 'Level 6 rules page shows: ' + line);
  assert.equal(r.backState, false);
  assert.equal(r.level6DifficultyBack, true);
  assert.ok(r.rulesDefault6.includes('夾去隻碟，等一等'), 'Level 6 rules page as before');
  assert.equal(r.level6Peg, false, 'hidden for another Level 6 game');
});

test('without the choice both games start exactly as before', { timeout: 120000 }, async (t) => {
  if (!browser) return t.skip('playwright unavailable');
  const { context, page, errors } = await openPage(VIEWPORTS.laptop);
  const r = await page.evaluate(async () => {
    const qa = window.__qa, wait = ms => new Promise(res => setTimeout(res, ms));
    const out = {};
    qa.startGame({ level: '5', theme: 'dimsum', duration: 900, affectedSide: 'right' }); await wait(500);
    out.five = { tea: qa.teaServe.state().on, adv: qa.teaServe.state().adv, text: window.render_game_to_text() };
    qa.startGame({ level: '67', level6Task: 'chopsticks', duration: 900, affectedSide: 'right' }); await wait(500);
    out.six = { tea: qa.teaServe.state().on, adv: qa.teaServe.state().adv, gameType: qa.state().gameType, text: window.render_game_to_text() };
    // a tea house Level 5 game followed by an ordinary one: the choice does not stick to the QA start
    qa.startGame({ level: '5', theme: 'dimsum', dimsumServe: true, duration: 900, affectedSide: 'right' }); await wait(500);
    out.teaOn = qa.teaServe.state().adv;
    qa.startGame({ level: '5', theme: 'laundry', duration: 900, affectedSide: 'right' }); await wait(500);
    out.laundry = { tea: qa.teaServe.state().on, adv: qa.teaServe.state().adv };
    return out;
  });
  await context.close();
  assert.deepEqual(errors, []);
  assert.equal(r.five.tea, false);
  assert.notEqual(r.five.adv, 'tea_serve');
  assert.ok(!r.five.text.includes('advGame=tea_serve'));
  assert.equal(r.six.tea, false);
  assert.notEqual(r.six.adv, 'tea_serve');
  assert.equal(r.six.gameType, 'dwell');
  assert.equal(r.teaOn, 'tea_serve');
  assert.equal(r.laundry.tea, false);
  assert.equal(r.laundry.adv, 'laundry');
});

/* ---------------- bigger circles ---------------- */

test('the circles are bigger, and the whole of each circle really picks up and really puts down', () => {
  assert.ok(html.includes('const TEA_SERVE_PICK_K = 1.3;'));
  const geo = functionSource('teaServeGeometry');
  // v159: the put-down circle is a full circle, as big as the laundry one; its top still sits under the chin
  assert.ok(geo.includes('g.ringR=Math.max(Math.min(slotW*0.62,fh*0.56),Math.min(cw,ch)*0.18); g.ringTop=fh*0.202;'));
  assert.ok(geo.includes('pr:L.r*TEA_SERVE_PICK_K'));
  const zone = functionSource('teaServeZone');
  assert.ok(zone.includes('ring.y+ring.ry*1.10'), 'the place that accepts reaches the bottom of the drawn circle');
  assert.ok(zone.includes('ring.x-ring.rx*1.10') && zone.includes('ring.x+ring.rx*1.10'), 'and is as wide as the drawn circle');
  const update = functionSource('teaServeUpdate');
  assert.ok(update.includes('r:G.pr'), 'the pick-up reach is the drawn circle');
  assert.ok(update.includes('picker.heldId&&(T.pickInRing||(teaServeOverTray(G,w)&&!teaServeInRing(G,w.member)))?TEA_SERVE_NO_ZONE:teaServeZone(G,w.member)'));
  const render = functionSource('teaServeRender');
  assert.ok(render.includes('drawTeaServeRing(ctx,x,y,G.pr,m0)'));
  assert.ok(render.includes('drawTeaServeRing(ctx,ring.x,ring.y,ring.rx,m0,ring.ry)'));
});

for (const [tag, viewport] of [['laptop', VIEWPORTS.laptop], ['iPad portrait', VIEWPORTS.ipadPortrait]]) {
  test('bigger circles (' + tag + '): the edge of the circle works; resting on the basket is not a delivery', { timeout: 240000 }, async (t) => {
    if (!browser) return t.skip('playwright unavailable');
    for (const level of ['5', '67']) {
      const { context, page, errors } = await openPage(viewport);
      await startTea(page, level, 'right');
      const r = await page.evaluate((level) => {
        const qa = window.__qa, grasp = level === '5', out = { rounds: [] };
        const pick = (x, y) => { window.__h(x, y, false, 14); return window.__h(x, y, grasp, grasp ? 14 : 70).carrying; };
        const put = (x, y) => { const n0 = qa.teaServe.state().placed; window.__h(x, y, grasp, 6);
          let s = qa.teaServe.state(); for (let i = 0; i < 140 && s.placed === n0; i++) s = window.__h(x, y, false, 1); return s.placed - n0; };
        out.layout = qa.teaServe.layout();
        // 1) pick up at the left edge of the circle, put down at the right edge of the circle in front of the one who asked
        let o = qa.teaServe.order(); out.first = o;
        out.rounds.push({ member: o.member, picked: pick(o.x - o.pr * 0.97, o.y), placed: put(o.ring.x + o.ring.rx * 0.97, o.ring.y) });
        window.__wait();
        // 2) the next one: pick up in the middle and stay on the basket — that is not a delivery
        o = qa.teaServe.order(); out.second = o;
        const picked = pick(o.x, o.y);
        let s = window.__h(o.x, o.y, grasp, 6); const n0 = s.placed;
        s = window.__h(o.x, o.y, false, 150);
        out.stay = { picked, placedMore: s.placed - n0 };
        // then really take it over: pick up at the top edge of the circle, put down at the bottom edge of the other circle
        if (!qa.teaServe.state().carrying) out.stay.again = pick(o.x, o.y - o.pr * 0.97);
        out.rounds.push({ member: o.member, picked: qa.teaServe.state().carrying, placed: put(o.ring.x - o.ring.rx * 0.5, o.ring.y + o.ring.ry * 0.9) });
        window.__wait();
        // 3) left edge of the circle in front of the third person
        o = qa.teaServe.order();
        out.rounds.push({ member: o.member, picked: pick(o.x + o.pr * 0.97, o.y), placed: put(o.ring.x - o.ring.rx * 0.97, o.ring.y) });
        out.end = qa.teaServe.state(); out.wrongCount = qa.state().wrongCount;
        return out;
      }, level);
      await context.close();
      assert.deepEqual(errors, []);
      const o = r.first, L = r.layout;
      assert.ok(Math.abs(o.pr - o.r * 1.3) < 0.5, 'pick-up circle is 1.3 times the basket');
      // bigger than the first circles (Level 6: 0.343 of the height of a person, Level 5: 0.285)
      assert.ok(o.ring.ry >= L.fh * 0.41 && o.ring.rx >= Math.min(L.slotW * 0.61, L.fh * 0.55), 'put-down circle is bigger');
      assert.ok(o.ring.x - o.ring.rx * 1.10 >= 0 && o.ring.x + o.ring.rx * 1.10 <= L.sw + 1, 'put-down circle inside the scene');
      // the oval stays below the face: its top is in the lower part of the figure
      const who = L.members[o.member];
      assert.ok(o.ring.y - o.ring.ry * 1.10 >= who.top + who.h * 0.58, 'the put-down circle does not cover the face');
      // the place that accepts covers the whole drawn oval
      assert.ok(o.zone.y + o.zone.h / 2 >= o.ring.y + o.ring.ry * 1.10 - 0.5);
      assert.ok(o.zone.x - o.zone.w / 2 <= o.ring.x - o.ring.rx * 1.10 + 0.5 && o.zone.x + o.zone.w / 2 >= o.ring.x + o.ring.rx * 1.10 - 0.5);
      assert.deepEqual(r.rounds.map(x => x.member), [0, 1, 2]);
      for (const x of r.rounds) { assert.equal(x.picked, true, 'picked up at the edge of the circle'); assert.equal(x.placed, 1, 'put down at the edge of the circle'); }
      assert.equal(r.stay.picked, true);
      assert.equal(r.stay.placedMore, 0, 'resting on the basket does not count as taking it to the person');
      assert.equal(r.wrongCount, 0, 'nothing is ever marked wrong');
      assert.equal(r.end.placed, 3);
    }
  });
}

/* ---------------- Level 5 ---------------- */

for (const [tag, viewport, side] of [['laptop', VIEWPORTS.laptop, 'right'], ['iPad landscape', VIEWPORTS.ipadLandscape, 'left'], ['iPad portrait', VIEWPORTS.ipadPortrait, 'right']]) {
  test('Level 5 tea house (' + tag + '): fist picks up, an opened hand at the one who asked puts down; a whole table ends with the bill', { timeout: 240000 }, async (t) => {
    if (!browser) return t.skip('playwright unavailable');
    const { context, page, errors } = await openPage(viewport);
    await startTea(page, '5', side);
    const r = await page.evaluate(() => {
      const qa = window.__qa, out = { rounds: [] };
      const first = qa.teaServe.order(), s0 = qa.teaServe.state();
      out.start = { adv: s0.adv, gameType: s0.gameType, order: first, cw: s0.cw, ch: s0.ch };
      // an open hand resting on the dim sum does not pick it up
      out.openOnly = window.__h(first.x, first.y, false, 40).carrying;
      // a hand the camera cannot see does nothing
      out.unseen = window.__lost(40).carrying;
      window.__h(first.x, first.y, false, 14);
      out.fist = window.__h(first.x, first.y, true, 14).carrying;
      // opened in front of somebody else: it goes back, nothing is marked wrong
      const other = first.others.find(m => Math.abs(m.member - first.member) >= 2);
      window.__h(other.x, other.y - 40, true, 8);
      const before = { score: qa.teaServe.state().score, wrong: qa.state().wrongCount };
      const wrong = window.__h(other.x, other.y - 40, false, 70);
      out.wrong = { carrying: wrong.carrying, placed: wrong.placed, backs: wrong.backs, score: wrong.score - before.score, wrong: qa.state().wrongCount - before.wrong, sameOrder: qa.teaServe.order().id === first.id };
      for (let k = 0; k < 6; k++) {
        window.__wait();
        const o = qa.teaServe.order();
        const round = { text: o.text, who: o.who, dish: o.dish, lowEdge: (o.y + o.r) / qa.teaServe.state().ch };
        window.__h(o.x, o.y, false, 14);
        round.promptReach = qa.teaServe.prompt();
        round.picked = window.__h(o.x, o.y, true, 14).carrying;
        const tz = { x: o.zone.x, y: o.spot.y - 10 };
        // on the way, half-way up the table, with the fist kept closed
        const mid = window.__h((o.x + tz.x) / 2, o.y - 6, true, 6);
        round.carried = mid.carrying && mid.placed === k;
        round.promptCarry = qa.teaServe.prompt();
        // while carrying, an unseen hand neither drops nor places it
        const lost = window.__lost(20);
        round.keptWhileUnseen = lost.carrying && lost.placed === k;
        const at = window.__h(tz.x, tz.y, true, 10);
        round.keptWhileFist = at.carrying && at.onDst && at.placed === k;
        round.promptArrive = qa.teaServe.prompt();
        let s = at; for (let i = 0; i < 80 && s.placed === k; i++) s = window.__h(tz.x, tz.y, false, 1);
        round.placed = s.placed; round.score = s.score; round.served = s.served;
        out.rounds.push(round);
      }
      out.afterSix = qa.teaServe.state();
      let s = out.afterSix; const c = document.getElementById('gameCanvas');
      for (let i = 0; i < 200 && s.phase !== 'bill'; i++) s = window.__h(c.width * 0.5, c.height * 0.45, false, 1);
      out.bill = { phase: s.phase, bills: s.bills };
      s = window.__wait();
      out.next = { table: s.table, served: s.served, phase: s.phase, order: qa.teaServe.order() };
      out.wrongCount = qa.state().wrongCount;
      out.said = window.__said.slice();
      out.text = window.render_game_to_text();
      return out;
    });
    await context.close();
    assert.deepEqual(errors, []);
    assert.equal(r.start.adv, 'tea_serve');
    assert.equal(r.start.gameType, 'grasp');
    assert.equal(r.openOnly, false, 'an open hand alone never picks up');
    assert.equal(r.unseen, false);
    assert.equal(r.fist, true, 'a fist on the dim sum picks it up');
    assert.deepEqual(r.wrong, { carrying: false, placed: 0, backs: 1, score: 0, wrong: 0, sameOrder: true }, 'opened elsewhere: back on the table, same order, nothing marked wrong');
    const names = ['婆婆', '公公', '媽媽', '弟弟', '婆婆', '公公'];
    r.rounds.forEach((round, k) => {
      assert.equal(round.who, names[k], 'the family take turns');
      assert.equal(round.text, '我想食' + round.dish);
      assert.equal(round.promptReach, '揸拳頭');
      assert.equal(round.picked, true, 'round ' + (k + 1) + ' picked up');
      assert.equal(round.carried, true, 'round ' + (k + 1) + ' stays in the fist on the way');
      assert.equal(round.keptWhileUnseen, true);
      assert.equal(round.keptWhileFist, true, 'a closed fist at the family member does not put it down');
      assert.equal(round.promptArrive, '打開隻手');
      assert.equal(round.placed, k + 1);
      assert.equal(round.score, (k + 1) * 10);
      assert.ok(round.lowEdge <= (viewport.width >= viewport.height ? 0.90 : 0.80), 'the dim sum to pick up is not at the bottom edge: ' + round.lowEdge.toFixed(2));
    });
    assert.equal(new Set(r.rounds.map(x => x.dish)).size, 6, 'six different dim sum on one table');
    assert.equal(r.afterSix.served, 6);
    assert.deepEqual(r.bill, { phase: 'bill', bills: 1 });
    assert.equal(r.next.table, 2, 'a new table follows by itself');
    assert.equal(r.next.served, 0);
    assert.equal(r.next.order.who, '婆婆');
    assert.equal(r.wrongCount, 0);
    assert.ok(r.said.includes(r.rounds[0].text + '。'), 'each order is read out once');
    assert.equal(r.said.filter(x => x === r.rounds[0].text + '。').length, 1);
    assert.ok(r.said.includes('食飽喇，埋單！'));
    assert.ok(r.text.includes('advGame=tea_serve'));
  });
}

/* ---------------- Level 6 ---------------- */

for (const [tag, viewport, side] of [['laptop', VIEWPORTS.laptop, 'right'], ['iPad landscape', VIEWPORTS.ipadLandscape, 'right'], ['iPad portrait', VIEWPORTS.ipadPortrait, 'left']]) {
  test('Level 6 tea house (' + tag + '): the chopstick tip stays to pick up and stays at the one who asked to put down', { timeout: 240000 }, async (t) => {
    if (!browser) return t.skip('playwright unavailable');
    const { context, page, errors } = await openPage(viewport);
    await startTea(page, '67', side);
    const r = await page.evaluate(() => {
      const qa = window.__qa, out = { rounds: [] };
      const first = qa.teaServe.order(), s0 = qa.teaServe.state();
      out.start = { adv: s0.adv, gameType: s0.gameType };
      // passing over the dim sum without staying does not pick it up
      out.passing = window.__h(first.x, first.y, false, 3).carrying;
      window.__h(first.x - 400, first.y - 200, false, 4);
      out.unseen = window.__lost(60).carrying;
      out.stayed = window.__h(first.x, first.y, false, 70).carrying;
      // staying in front of somebody else: nothing happens, it is still on the chopsticks
      const other = first.others.find(m => Math.abs(m.member - first.member) >= 2);
      const wrong = window.__h(other.x, other.y - 40, false, 90);
      out.wrong = { carrying: wrong.carrying, placed: wrong.placed, score: wrong.score, wrong: qa.state().wrongCount };
      for (let k = 0; k < 6; k++) {
        window.__wait();
        const o = qa.teaServe.order();
        const round = { text: o.text, who: o.who, dish: o.dish };
        if (!qa.teaServe.state().carrying) {
          // well away from the dim sum (the baskets are bigger now, so the far point is the far top corner)
          const cv = document.getElementById('gameCanvas');
          window.__h(o.x > cv.width / 2 ? cv.width * 0.05 : cv.width * 0.95, cv.height * 0.18, false, 3);
          round.promptFar = qa.teaServe.prompt();
          let s = qa.teaServe.state(); for (let i = 0; i < 120 && !s.carrying; i++) s = window.__h(o.x, o.y, false, 1);
        }
        round.picked = qa.teaServe.state().carrying;
        const tz = { x: o.zone.x, y: o.spot.y - 10 };
        const lost = window.__lost(20);
        round.keptWhileUnseen = lost.carrying && lost.placed === k;
        const arrive = window.__h(tz.x, tz.y, false, 3);
        round.notInstant = arrive.carrying && arrive.placed === k;
        round.promptArrive = qa.teaServe.prompt();
        let s = arrive; for (let i = 0; i < 120 && s.placed === k; i++) s = window.__h(tz.x, tz.y, false, 1);
        round.placed = s.placed; round.score = s.score;
        out.rounds.push(round);
      }
      let s = qa.teaServe.state(); const c = document.getElementById('gameCanvas');
      for (let i = 0; i < 200 && s.phase !== 'bill'; i++) s = window.__h(c.width * 0.5, c.height * 0.45, false, 1);
      out.bill = { phase: s.phase, bills: s.bills };
      s = window.__wait();
      out.next = { table: s.table, served: s.served };
      out.wrongCount = qa.state().wrongCount;
      out.gameType = qa.state().gameType;
      out.said = window.__said.slice();
      return out;
    });
    await context.close();
    assert.deepEqual(errors, []);
    assert.equal(r.start.adv, 'tea_serve');
    assert.equal(r.start.gameType, 'dwell', 'Level 6 chopsticks keeps its own way of working');
    assert.equal(r.passing, false);
    assert.equal(r.unseen, false);
    assert.equal(r.stayed, true, 'staying on the dim sum picks it up');
    assert.deepEqual(r.wrong, { carrying: true, placed: 0, score: 0, wrong: 0 }, 'in front of somebody else: nothing happens');
    const names = ['婆婆', '公公', '媽媽', '弟弟', '婆婆', '公公'];
    r.rounds.forEach((round, k) => {
      assert.equal(round.who, names[k]);
      assert.equal(round.text, '我想食' + round.dish);
      if (k > 0) assert.equal(round.promptFar, '筷子尖指住' + round.dish);
      assert.equal(round.picked, true, 'round ' + (k + 1) + ' picked up');
      assert.equal(round.keptWhileUnseen, true);
      assert.equal(round.notInstant, true, 'arriving alone does not put it down');
      assert.equal(round.promptArrive, '等一等');
      assert.equal(round.placed, k + 1);
      assert.equal(round.score, (k + 1) * 10);
    });
    assert.deepEqual(r.bill, { phase: 'bill', bills: 1 });
    assert.equal(r.next.table, 2);
    assert.equal(r.next.served, 0);
    assert.equal(r.wrongCount, 0);
    assert.equal(r.gameType, 'dwell');
    assert.ok(r.said.includes(r.rounds[0].text + '。'));
    assert.ok(r.said.includes('食飽喇，埋單！'));
  });
}

/* ---------------- end page, English ---------------- */

test('the end page says how many were served; English names are used in English', { timeout: 120000 }, async (t) => {
  if (!browser) return t.skip('playwright unavailable');
  const { context, page, errors } = await openPage(VIEWPORTS.laptop);
  await startTea(page, '5', 'right');
  const r = await page.evaluate(async () => {
    const qa = window.__qa, out = {};
    for (let k = 0; k < 2; k++) {
      window.__wait();
      const o = qa.teaServe.order(), tz = { x: o.zone.x, y: o.spot.y - 10 };
      window.__h(o.x, o.y, false, 14); window.__h(o.x, o.y, true, 14); window.__h(tz.x, tz.y, true, 8);
      let s = qa.teaServe.state(); for (let i = 0; i < 80 && s.placed === k; i++) s = window.__h(tz.x, tz.y, false, 1);
    }
    out.placed = qa.teaServe.state().placed;
    window.__wait();
    const zh = qa.teaServe.order().text;
    out.zh = zh;
    if (window.YCHLanguage && window.YCHLanguage.setLanguage) { window.YCHLanguage.setLanguage('en'); out.en = qa.teaServe.order().text; window.YCHLanguage.setLanguage('zh-Hant'); }
    qa.setTimeLeft(2); window.advanceTime(6000, 120); await new Promise(res => setTimeout(res, 300));
    out.screen = qa.state().screen;
    const el = document.getElementById('dealResultSummary');
    out.summary = el && !el.hidden ? el.textContent : '';
    return out;
  });
  await context.close();
  assert.deepEqual(errors, []);
  assert.equal(r.placed, 2);
  assert.match(r.zh, /^我想食/);
  if (r.en !== undefined) assert.match(r.en, /^I would like /);
  assert.equal(r.summary, '茶樓：今次送咗 2 籠點心畀屋企人。');
});

test('Level 6 counts pieces, not baskets', () => {
  const text = functionSource('teaServeSummaryText');
  assert.match(text, /if\(teaServeBowls\(\)\)\{/);
  assert.ok(text.includes("'茶樓：今次夾咗 '+n+' 件點心畀屋企人。'"));
  assert.ok(text.includes("'茶樓：今次送咗 '+n+' 籠點心畀屋企人。'"));
});

/* ---------------- release markers ---------------- */

test('v153 release markers', () => {
  const sw = readFileSync(path.join(root, 'service-worker.js'), 'utf8');
  const manifest = readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');
  assert.match(sw, /^const CACHE_VERSION = "fthue-rehab-v160-20261208-supermarket-ring-size";/);
  assert.match(html, /const LEVEL_APP_BUILD = "v160-20261208-supermarket-ring-size";/);
  assert.match(manifest, /"start_url": "\.\/index\.html\?build=v160-20261208-supermarket-ring-size"/);
  assert.match(html, /perf v160 {2}/);
});
