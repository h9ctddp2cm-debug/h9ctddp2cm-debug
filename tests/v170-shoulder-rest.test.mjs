import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// v170 — the therapist (13 December), Level 3 and Level 4 (shoulder flexion), every game:
//   「請加在所有level 3及level 4遊戲」 — a rest after every 10 lifts;
//   「要大大隻字寫「休息30秒」」 「然後有倒計時」 — large words and a countdown;
//   「可選預先選休息20或30秒」 — the rest is 20 or 30 seconds, chosen before the game.
//   (14 December) 「休息要綠色字，然後每一秒要倒數「00:30」「00:29」「00:28」…」 and a cartoon
//   of one of three department therapists pops up holding a 休息 board — green words, a clock
//   that counts down every second, and the three cartoons take turns.
//   (14 December) Level 3 keeps a rest after every 10 lifts; Level 4 rests after every 15,
//   「可選10或15」 — on Level 4 the settings page offers 10 or 15 (15 unless chosen).
//   「然後左上的所有設定該隱藏在「⚙️」的符號，按它才會顯示」 — in Level 3 / 4 the count, the
//   time and the small angle tag at the top left stay hidden until the gear button is pressed.
//   - A lift is one real lift of the arm to the target (or the arm still kept up).
//   - The rest starts after the picture of the tenth lift has finished.
//   - While resting nothing is counted and the next lift does not start.
//   - No detection threshold is changed. Level 5 / Level 6 and the other flow are not changed.
//   - Decorate the Christmas tree (Level 3 / 4): the dancing character is the rest; it now
//     comes after every 10 lifts (it was every two minutes) with the same words and countdown.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = readFileSync(path.join(root, 'service-worker.js'), 'utf8');
const manifest = readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');
const loc = readFileSync(path.join(root, 'localization.js'), 'utf8');

function functionSource(name){
  const start = html.indexOf('\nfunction ' + name + '(');
  assert.ok(start >= 0, 'function ' + name + ' exists');
  const end = html.indexOf('\n}\n', start);
  return html.slice(start + 1, end + 2);
}

test('v170 release markers', () => {
  assert.match(sw, /^const CACHE_VERSION = "fthue-rehab-v170-20261213-shoulder-rest";/);
  assert.ok(html.includes('const LEVEL_APP_BUILD = "v170-20261213-shoulder-rest";'));
  assert.match(manifest, /index\.html\?build=v170-20261213-shoulder-rest/);
  assert.match(html, /perf v170 {2}/);
});

test('the rule: every 10 lifts on Level 3 and every 10 or 15 on Level 4 (15 unless chosen), 20 or 30 seconds (30 unless chosen), not in the last minute', () => {
  assert.match(html, /const SHOULDER_REST_EVERY_REPS = 10;/);
  assert.match(html, /const SHOULDER_REST_EVERY_REPS_LEVEL4 = 15;/);
  assert.match(html, /const SHOULDER_REST_EVERY_CHOICES_LEVEL4 = \[10,15\];/);
  assert.match(html, /shoulderRestEvery4: 15,/);
  assert.match(functionSource('shoulderRestEvery'), /if\(state\.level!=='4'\) return SHOULDER_REST_EVERY_REPS;/);
  assert.match(functionSource('shoulderRestEvery'), /SHOULDER_REST_EVERY_CHOICES_LEVEL4\.includes\(Number\(state\.shoulderRestEvery4\)\)\?Number\(state\.shoulderRestEvery4\):SHOULDER_REST_EVERY_REPS_LEVEL4;/);
  assert.match(html, /const SHOULDER_REST_CHOICES = \[20,30\];/);
  assert.match(html, /const SHOULDER_REST_DEFAULT_SEC = 30;/);
  assert.match(html, /const SHOULDER_REST_MIN_LEFT_S = 60;/);
  assert.match(html, /shoulderRestSec: 30,/);
  assert.match(functionSource('shoulderRestEnabled'), /return isShoulderFlexionLevel\(\);/);
  assert.match(functionSource('isShoulderFlexionLevel'), /!research\.active/);
  const due = functionSource('shoulderRestDue');
  assert.match(due, /shoulderRest\.lifts>=shoulderRestEvery\(\)/);
  assert.match(due, /timeLeft>=SHOULDER_REST_MIN_LEFT_S/);
  // waits for the picture of the tenth lift (and a story scene) to finish
  const can = functionSource('shoulderRestCanStart');
  assert.match(can, /!shoulderRewardCycle\.active/);
  assert.match(can, /!shoulderFlexionState\.targetReady/);
  assert.match(can, /!shoulderRestStoryBusy\(\)/);
  assert.match(can, /!isXmasTreeTheme\(\)/);
});

test('large words and a countdown; spoken once at the start and at the end', () => {
  assert.match(functionSource('shoulderRestTitle'), /dealText\('休息 '\+n\+' 秒','Rest '\+n\+' seconds'\)/);
  assert.match(html, /const SHOULDER_REST_SAY = \{ 20:'休息二十秒，放低隻手。', 30:'休息三十秒，放低隻手。' \};/);
  assert.match(html, /const SHOULDER_REST_DONE_SAY = '休息完，繼續。';/);
  const draw = functionSource('drawShoulderRestOverlay');
  assert.match(draw, /shoulderRestTitle\(\)/);
  assert.match(draw, /shoulderRestDrawClock\(ctx,shoulderRestClock\(secs\),/);
  assert.match(draw, /Math\.min\(cw\*0\.42,ch\*0\.40\)/, 'the clock is very large');
  // drawn on the real game picture, after everything else
  assert.match(html, /drawLevel4SelectedArmOverlay\(gameCtx, gameCanvas\.width, gameCanvas\.height\);\n\s*drawShoulderRestOverlay\(gameCtx, gameCanvas\.width, gameCanvas\.height\);/);
});

test('green words, and the countdown is written 00:30, 00:29, 00:28 …', () => {
  assert.match(html, /const SHOULDER_REST_GREEN = '#15803d';/);
  const draw = functionSource('drawShoulderRestOverlay');
  // the title and the clock are both drawn in the green
  assert.match(draw, /ctx\.fillStyle=SHOULDER_REST_GREEN; ctx\.font='900 '\+titlePx\+'px '\+font;\n\s*ctx\.fillText\(title,/);
  assert.ok(!/#b91c1c|#dc2626|#c2410c/.test(draw), 'no red or orange left on the rest card');
  const clock = new Function(functionSource('shoulderRestClock') + '; return shoulderRestClock;')();
  assert.deepEqual([30, 29, 28, 20, 10, 9, 1, 0].map(clock), ['00:30', '00:29', '00:28', '00:20', '00:10', '00:09', '00:01', '00:00']);
  assert.equal(clock(-3), '00:00');
  // every character has a fixed width, so the clock does not shake when a second passes
  assert.match(functionSource('shoulderRestDrawClock'), /const w=\(ch2===':'\?cw2:dw\); ctx\.fillText\(ch2,x\+w\/2,cy\); x\+=w;/);
});

test('a cartoon pops up holding a 休息 board: the three therapists take turns', () => {
  const m = html.match(/const SHOULDER_REST_CHARS = \[([\s\S]*?)\n\];/);
  assert.ok(m, 'the list of cartoons exists');
  const names = [...m[1].matchAll(/name:'([a-z0-9]+)'/g)].map(x => x[1]);
  assert.deepEqual(names, ['therapist1', 'therapist2', 'therapist3']);
  for(const name of names){
    const file = path.join(root, 'img', 'rest', name + '.png');
    assert.ok(existsSync(file), name + '.png is in img/rest');
    const size = statSync(file).size;
    assert.ok(size > 20000 && size < 400000, name + '.png is a small picture: ' + size);
    assert.equal(readFileSync(file).subarray(1, 4).toString('latin1'), 'PNG');
  }
  // the first rest shows the first cartoon, the second the next, and so on, round and round
  assert.match(functionSource('shoulderRestChar'), /const n=Math\.max\(1,shoulderRest\.count\|\|1\)-1;\n\s*return SHOULDER_REST_CHARS\[n%SHOULDER_REST_CHARS\.length\];/);
  const who = functionSource('drawShoulderRestChar');
  assert.match(who, /const word=dealText\('休息','Rest'\);/);
  assert.match(who, /ctx\.fillStyle=SHOULDER_REST_GREEN;\n\s*ctx\.fillText\(word,/, 'the word on the board is green too');
  assert.match(html, /const SHOULDER_REST_POP_MS = 600;/);
  assert.match(who, /const out=clamp01\(\(500-leftMs\)\/500\);/, 'it goes back down in the last half second');
  // the picture not ready yet: nothing is drawn, the words and the clock still show
  assert.match(who, /if\(!im\|\|!im\.complete\|\|!im\.naturalWidth\) return false;/);
  // loaded when a Level 3 / 4 game is running, so the first rest already has it; the Christmas tree keeps its own dancing character
  assert.match(functionSource('shoulderRestTick'), /if\(shoulderRestEnabled\(\)&&!isXmasTreeTheme\(\)\) shoulderRestPreload\(\);/);
  assert.match(functionSource('drawShoulderRestOverlay'), /const who=xmas\?null:shoulderRestChar\(\);/);
  // it stays clear of the small camera picture on an upright phone and of the small angle tag
  assert.match(functionSource('drawShoulderRestOverlay'), /shoulderRestDomBox\(gameVideo,cw,ch\)/);
  assert.match(functionSource('drawShoulderRestOverlay'), /shoulderRestDomBox\(document\.getElementById\('level4CalibBar'\),cw,ch\)/);
});

test('gear button: the top-right buttons are tucked behind it until it is pressed; count, time and the angle tag always show', () => {
  // the gear is the last button of the top-right row
  assert.match(html, /data-testid="button-game-stop">停止<\/button>\n\s*<button type="button" class="game-control-btn gear-btn" id="btnControlsGear" aria-label="顯示或隱藏按鈕" aria-expanded="false"\n\s*data-testid="button-controls-gear"><svg /);
  assert.match(html, /\.game-control-btn\.gear-btn\{ display:none; min-width:58px; width:58px; padding:0; \}/, 'no gear in the other flow');
  assert.match(html, /\.game-stage\.public-clean-hud \.game-control-btn\.gear-btn\{ display:flex; \}/);
  assert.match(html, /\.game-stage\.public-clean-hud:not\(\.controls-open\) \.game-controls > \.game-control-btn:not\(\.gear-btn\)\{ display:none !important; \}/);
  assert.match(html, /html\[data-screen="game"\]\[data-game-controls="closed"\] \.language-switcher\{ display:none; \}/, 'the language button is tucked away too');
  // the top-left count, time and angle tag are never hidden by the gear
  assert.doesNotMatch(html, /hud-gear|HudGear|hud-open/);
  assert.doesNotMatch(html, /:not\(\.controls-open\) \.hud\b/);
  assert.doesNotMatch(html, /:not\(\.controls-open\) \.level4-calib/);
  // closed again at the start of every game
  assert.match(html, /classList\.toggle\('public-clean-hud', !research\.active\);\n\s*setControlsGearOpen\(false\);/);
  assert.match(functionSource('setControlsGearOpen'), /stage\.classList\.toggle\('controls-open', !!open\);/);
  assert.match(functionSource('setControlsGearOpen'), /b\.setAttribute\('aria-expanded', open \? 'true' : 'false'\);/);
  assert.match(functionSource('setControlsGearOpen'), /if\(research\.active\) delete document\.documentElement\.dataset\.gameControls;\n\s*else document\.documentElement\.dataset\.gameControls = open \? 'open' : 'closed';/);
  assert.ok(loc.includes("'顯示或隱藏按鈕':'Show or hide buttons',"));
  assert.ok(!loc.includes('顯示或隱藏次數及時間'));
  // a touch target of at least 44 px, also on a phone
  assert.match(html, /\.game-control-btn\.gear-btn\{ min-width:52px !important; width:52px; \}/);
});

test('the countdown only runs while the game is running and not paused', () => {
  const tick = functionSource('shoulderRestTick');
  assert.match(tick, /if\(state\.running&&!state\.paused\) shoulderRest\.leftMs-=Math\.min\(SHOULDER_REST_TICK_MAX_MS,gap\);/);
  assert.match(html, /const SHOULDER_REST_TICK_MAX_MS = 250;/);
});

test('no detection threshold is changed; the rest only withholds new frames from the shoulder controller', () => {
  assert.match(html, /const shoulderFrame = \(subjectDecision\.held \|\| shoulderRestQuiet\(\)\) \? \{ \.\.\.frame, generation:NaN \} : frame;/);
  // the Christmas tree dance (Level 3 / 4) is a rest too; a lift still waiting for its count is counted first
  assert.match(functionSource('shoulderRestQuiet'), /return shoulderRest\.active\|\|\(shoulderRestXmasQuiet\(\)&&!shoulderFlexionState\.targetReady\);/);
  assert.match(functionSource('shoulderRestXmasQuiet'), /return shoulderRestEnabled\(\)&&shoulderRestXmasDancing\(\);/);
  const controller = readFileSync(path.join(root, 'shoulder-flexion-controller.js'), 'utf8');
  assert.ok(!/shoulderRest/.test(controller), 'the controller itself is untouched');
  // the award block is skipped while resting; the count of lifts is separate from the score
  assert.match(html, /if\(resting\|\|shoulderRestXmasQuiet\(\)\)\{\s*\/\/ 休息緊\s*\}else if\(shoulderFlexionState\.targetReady&&!shoulderFlexionCycleAwarded\)\{\s*shoulderFlexionCycleAwarded=true;/);
  assert.match(html, /if\(!resting\)\{\s*shoulderRestWatchArm\(\);\s*if\(shoulderFlexionState\.targetReady&&!shoulderFlexionCycleAwarded\) shoulderRestNoteLift\(\);\s*\}/);
  assert.match(html, /const SHOULDER_REWARD_MIN_MS = 2600\b/);
  assert.match(html, /PINCH_ENTER = 0\.58\b/);
});

test('Christmas tree: Level 3 / 4 dance after every 10 lifts; Level 5 / 6 keep the two-minute rule', () => {
  const due = functionSource('xmasDanceDue');
  assert.match(due, /if\(isShoulderFlexionLevel\(\)\) return shoulderRestDue\(\);/);
  assert.match(due, /xmasStory\.playMs>=XMAS_DANCE_EVERY_MS/);
  assert.match(html, /const XMAS_DANCE_EVERY_MS = 120000;/);
  assert.match(html, /const XMAS_DANCE_MS = 30000;/);
  assert.match(functionSource('xmasQueueDance'), /ms:XMAS_WALK_IN_MS\+\(isShoulderFlexionLevel\(\)\?shoulderRestMs\(\):XMAS_DANCE_MS\)/);
});

test('settings page: a card to choose 20 or 30 seconds, Level 3 / 4 only', () => {
  assert.match(html, /<div class="card simple-card" id="shoulderRestCard" data-accordion="shoulder-rest" hidden>/);
  assert.match(html, /<h2><span id="shoulderRestEveryLabel">每 10 下休息<\/span><span class="selected-preview" id="preview-shoulder-rest">30 秒<\/span><\/h2>/);
  assert.match(functionSource('renderShoulderRestSettings'), /everyText='每 '\+shoulderRestEvery\(\)\+' 下休息';/);
  assert.match(loc, /'每 15 下休息':'Rest every 15 lifts',/);
  // Level 4 only: a row to choose 10 or 15 lifts
  assert.match(html, /<div class="option-row" id="shoulderRestEveryOptions" style="margin-bottom:10px" hidden>/);
  assert.match(html, /#shoulderRestEveryOptions\[hidden\]\{ display:none; \}/);
  assert.match(html, /data-shoulder-rest-every="10" data-testid="button-rest-every-10">10 下<\/button>/);
  assert.match(html, /class="option-btn selected" type="button" data-shoulder-rest-every="15" data-testid="button-rest-every-15">15 下<\/button>/);
  assert.match(functionSource('renderShoulderRestSettings'), /everyRow\.hidden=state\.level!=='4';/);
  assert.match(loc, /'10 下':'10 lifts',\n\s*'15 下':'15 lifts',/);
  assert.match(html, /data-shoulder-rest="20"[^>]*>20 秒<\/button>/);
  assert.match(html, /data-shoulder-rest="30"[^>]*>30 秒<\/button>/);
  assert.match(functionSource('renderShoulderRestSettings'), /const enabled=!research\.active&&\(state\.level==='3'\|\|state\.level==='4'\);/);
  assert.match(loc, /'每 10 下休息':'Rest every 10 lifts',/);
});

// ---------- in the real page ----------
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

// Plays one game with a drawn arm. `run` is evaluated in the page with helpers on window.__r.
async function play(start, run, arg){
  const context = await browser.newContext({ viewport: { width: 1413, height: 653 } });
  await context.addInitScript(() => {
    window.__said = [];
    try{
      const s = window.speechSynthesis;
      s.speak = u => { window.__said.push(u.text); setTimeout(() => { try{ u.onend && u.onend({}); }catch(e){} }, 0); };
      s.cancel = () => {};
    }catch(e){}
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'domcontentloaded' });
  try{
    await page.evaluate(start => {
      const qa = window.__qa;
      qa.startGame(Object.assign({ duration: 600, affectedSide: 'right', dwellMs: 0, laundryLoadSize: 'short', shopListSize: 'short' }, start));
      window.requestAnimationFrame = () => 0;
      const target = Number(start.shoulderTargetDeg) || 30;
      const noCard = () => { const c = document.getElementById('adaptiveProgressionCard');
        if(c && c.classList.contains('show')){ const b = document.getElementById('btnAdaptiveDecline'); if(b) b.click(); } };
      // the arm is drawn swinging forward, as the camera sees a real lift
      const pose = (deg, frames) => { noCard(); const L = .26, sh = { x: .42, y: .42 }, r = deg * Math.PI / 180;
        for(let i = 0; i < frames; i++){ window.advanceTime(33, 1);
          qa.setLevel4Pose({ shoulder: sh, elbow: { x: sh.x - Math.sin(r) * L * .5, y: sh.y + Math.cos(r) * L * .5 },
            wrist: { x: sh.x - Math.sin(r) * L, y: sh.y + Math.cos(r) * L }, frames: 1 }); } };
      const ramp = (a, b, n) => { for(let i = 1; i <= n; i++) pose(a + (b - a) * i / n, 1); };
      const st = () => { const g = qa.state(), r = qa.shoulderRest.state();
        return { done: g.correctCount, score: g.score, lifts: r.lifts, active: r.active, leftMs: r.leftMs, shown: r.shown, rests: r.count, title: r.title, timeLeft: r.timeLeft, clock: r.clock, who: r.who, pictures: r.pictures }; };
      // one real lift: up to just past the target, a short stay, down, then watch the picture
      const lift = (peak, waitMs) => { ramp(0, peak || target, 20); pose(peak || target, 15); ramp(peak || target, 0, 20);
        pose(0, Math.ceil((waitMs == null ? 4500 : waitMs) / 33)); return st(); };
      const wait = ms => { pose(0, Math.ceil(ms / 33)); return st(); };
      window.__r = { pose, ramp, st, lift, wait, target };
      pose(0, 40);
    }, start);
    const out = await page.evaluate(run, arg);
    await page.waitForTimeout(60);
    const said = await page.evaluate(() => window.__said.slice());
    assert.deepEqual(errors, []);
    return { out, said };
  }finally{
    await context.close();
  }
}

const untilRest = max => { const r = window.__r, seen = []; let s = r.st();
  for(let k = 0; k < max && !s.active; k++){ s = r.lift(); seen.push(s.lifts); }
  return { seen, s }; };

test('bowling, Level 3: the rest comes after the tenth lift, counts down 30 seconds, then the game carries on', { timeout: 120000 }, async t => {
  if(!browser){ t.skip('playwright unavailable'); return; }
  const { out, said } = await play({ level: '3', theme: 'bowlinglane', shoulderTargetDeg: 30 }, () => {
    const r = window.__r, o = { before: [] };
    for(let k = 0; k < 9; k++){ const s = r.lift(); o.before.push([s.lifts, s.active, s.shown]); }
    o.tenth = r.lift();
    const done0 = o.tenth.done;
    // lifting during the rest counts nothing
    r.ramp(0, 40, 20); r.pose(40, 30); r.ramp(40, 0, 20);
    o.during = r.st(); o.gained = o.during.done - done0;
    o.shownSeen = []; o.clocks = [];
    let n = 0; while(r.st().active && n < 1500){ r.pose(0, 1); n++; const c = r.st().clock;
      if(c !== o.clocks[o.clocks.length - 1]) o.clocks.push(c);
      if(n % 60 === 0) o.shownSeen.push(r.st().shown); }
    o.restMs = Math.round((n + 80 + Math.ceil(4500 / 33) * 0) * 33);   // + the 80 frames lifted during the rest
    o.end = r.st();
    o.next = r.lift();
    return o;
  });
  assert.deepEqual(out.before.map(x => x[0]), [1, 2, 3, 4, 5, 6, 7, 8, 9], 'one real lift counts once');
  assert.ok(out.before.every(x => x[1] === false && x[2] === 0), 'no rest before the tenth lift');
  assert.equal(out.tenth.active, true, 'resting after the tenth lift');
  assert.equal(out.tenth.rests, 1);
  assert.equal(out.tenth.title, '休息 30 秒');
  assert.ok(out.tenth.shown >= 24 && out.tenth.shown <= 30, 'countdown shown: ' + out.tenth.shown);
  assert.equal(out.gained, 0, 'a lift during the rest is not counted');
  assert.equal(out.during.lifts, 0);
  for(let i = 1; i < out.shownSeen.length; i++) assert.ok(out.shownSeen[i] <= out.shownSeen[i - 1], 'the number only goes down');
  assert.equal(out.tenth.who, 'therapist1', 'the first rest shows the first cartoon');
  assert.match(out.tenth.clock, /^00:(2[4-9]|30)$/, 'written as a clock: ' + out.tenth.clock);
  // every second is shown once, in order, down to 00:01, and then the card is gone
  const i20 = out.clocks.indexOf('00:20');
  assert.ok(i20 >= 0, 'clock values seen: ' + out.clocks.join(' '));
  const want = []; for(let v = 20; v >= 1; v--) want.push('00:' + (v < 10 ? '0' : '') + v);
  assert.deepEqual(out.clocks.slice(i20, i20 + 20), want);
  assert.equal(out.clocks[out.clocks.length - 1], '00:00');
  assert.equal(out.end.active, false);
  assert.equal(out.end.shown, 0);
  assert.equal(out.end.who, '');
  assert.equal(out.next.lifts, 1, 'the next lift is counted again');
  assert.ok(out.next.done > out.end.done, 'and scores');
  assert.equal(said.filter(x => x === '休息三十秒，放低隻手。').length, 1);
  assert.equal(said.filter(x => x === '休息完，繼續。').length, 1);
});

test('the three cartoons take turns: first, second, third, then the first again; the pictures load', { timeout: 120000 }, async t => {
  if(!browser){ t.skip('playwright unavailable'); return; }
  const { out } = await play({ level: '4', theme: 'basketball', shoulderTargetDeg: 60 }, async () => {
    const r = window.__r, qa = window.__qa, o = { who: [], scoreBefore: 0 };
    for(let k = 0; k < 4; k++){
      qa.shoulderRest.setLifts(14);   // Level 4: the fifteenth lift brings the rest
      let s = r.lift(), tries = 0;
      while(!s.active && tries < 3){ s = r.lift(); tries++; }
      o.who.push(s.who);
      if(k === 0){ await new Promise(done => setTimeout(done, 600)); r.pose(0, 2); o.pictures = r.st().pictures; }
      qa.shoulderRest.skip(); r.pose(0, 60);
    }
    o.after = r.st();
    return o;
  });
  assert.deepEqual(out.who, ['therapist1', 'therapist2', 'therapist3', 'therapist1']);
  assert.deepEqual(out.pictures, ['therapist1', 'therapist2', 'therapist3'], 'all three pictures are loaded by the first rest');
  assert.equal(out.after.active, false);
  assert.equal(out.after.who, '');
});

test('the rest lasts the chosen time: 20 seconds when chosen, and the words say 20', { timeout: 120000 }, async t => {
  if(!browser){ t.skip('playwright unavailable'); return; }
  const { out, said } = await play({ level: '4', theme: 'basketball', shoulderTargetDeg: 60, shoulderRestSec: 20 }, () => {
    const r = window.__r, qa = window.__qa, o = {};
    qa.shoulderRest.setLifts(14);
    r.lift(56, 0);                    // the fifteenth lift (Level 4); stop as soon as the arm is down
    let n = 0; while(!r.st().active && n < 400){ r.pose(0, 1); n++; }
    o.start = r.st();
    let f = 0; while(r.st().active && f < 1500){ r.pose(0, 1); f++; }
    o.frames = f; o.end = r.st();
    return o;
  });
  assert.equal(out.start.active, true);
  assert.equal(out.start.title, '休息 20 秒');
  assert.ok(out.start.shown === 20, 'starts at 20: ' + out.start.shown);
  const seconds = out.frames * 33 / 1000;
  assert.ok(seconds > 19 && seconds < 21.5, 'lasted ' + seconds + ' s');
  assert.equal(said.filter(x => x === '休息二十秒，放低隻手。').length, 1);
});

test('the countdown stops while the game is paused, and there is no rest in the last minute', { timeout: 120000 }, async t => {
  if(!browser){ t.skip('playwright unavailable'); return; }
  const { out } = await play({ level: '3', theme: 'bowlinglane', shoulderTargetDeg: 30 }, () => {
    const r = window.__r, qa = window.__qa, o = {};
    qa.shoulderRest.setLifts(9); r.lift(); o.start = r.st();
    const left0 = o.start.leftMs;
    document.getElementById('btnGameRest').click();
    for(let i = 0; i < 90; i++) window.advanceTime(33, 1);
    o.pausedLost = left0 - qa.shoulderRest.state().leftMs; o.paused = qa.state().paused;
    document.getElementById('btnSessionRestResume').click();
    for(let i = 0; i < 60; i++) window.advanceTime(33, 1);
    o.resumedLost = left0 - qa.shoulderRest.state().leftMs; o.resumedPaused = qa.state().paused;
    qa.shoulderRest.skip(); o.afterSkip = r.st();
    // last minute: ten more lifts, no rest
    qa.setTimeLeft(55); qa.shoulderRest.setLifts(9); o.late = r.lift(); o.lateDue = qa.shoulderRest.state().due;
    return o;
  });
  assert.equal(out.start.active, true);
  assert.equal(out.paused, true);
  assert.ok(out.pausedLost <= 300, 'paused: the countdown does not run (' + out.pausedLost + ' ms)');
  assert.equal(out.resumedPaused, false);
  assert.ok(out.resumedLost >= 1200 && out.resumedLost <= 2600, 'resumed: the countdown carries on (' + out.resumedLost + ' ms)');
  assert.equal(out.afterSkip.active, false);
  assert.equal(out.late.active, false, 'no rest with less than a minute left');
  assert.equal(out.lateDue, false);
});

test('an arm kept up keeps counting; the bonus point on the way down from a high lift is not an extra lift', { timeout: 120000 }, async t => {
  if(!browser){ t.skip('playwright unavailable'); return; }
  const { out } = await play({ level: '3', theme: 'bowlinglane', shoulderTargetDeg: 30 }, () => {
    const r = window.__r, o = {};
    // a high lift (well past the target) and down again
    o.high = r.lift(60);
    // an arm kept up through three pictures
    r.ramp(0, 40, 20); r.pose(40, 270); o.held = r.st(); r.ramp(40, 0, 20); r.pose(0, 120);
    return o;
  });
  assert.equal(out.high.lifts, 1, 'one high lift is one lift');
  assert.ok(out.high.done >= 1);
  assert.ok(out.held.lifts >= 3 && out.held.lifts <= 5, 'kept up: every picture counts (' + out.held.lifts + ')');
});

for(const [name, start] of [
  ['basketball, Level 4', { level: '4', theme: 'basketball', shoulderTargetDeg: 60 }],
  ['tea house, Level 3', { level: '3', theme: 'dimsum', shoulderTargetDeg: 30, dimsumSceneMode: 'teahouse' }],
  ['mahjong, Level 4', { level: '4', theme: 'mahjong', shoulderTargetDeg: 60 }],
  ['playing cards, Level 3', { level: '3', theme: 'cards', shoulderTargetDeg: 30 }],
  ['Hong Kong tour, Level 4', { level: '4', theme: 'tsuenwan', shoulderTargetDeg: 60 }],
  ['supermarket, Level 3', { level: '3', theme: 'supermarket', shoulderTargetDeg: 30 }],
  ['laundry, Level 4', { level: '4', theme: 'laundry', shoulderTargetDeg: 60 }],
]){
  const every = start.level === '4' ? 15 : 10;
  test(name + ': rests after ' + (every === 15 ? 'fifteen' : 'ten') + ' lifts and carries on afterwards', { timeout: 150000 }, async t => {
    if(!browser){ t.skip('playwright unavailable'); return; }
    const { out, said } = await play(start, peak => {
      const r = window.__r, o = { seen: [], every: window.__qa.shoulderRest.state().every };
      let s = r.st();
      for(let k = 0; k < o.every + 3 && !s.active; k++){ s = r.lift(peak); o.seen.push(s.lifts); }
      o.start = s;
      let n = 0; while(r.st().active && n < 1500){ r.pose(0, 1); n++; }
      o.end = r.st(); o.next = r.lift(peak);
      return o;
    }, start.level === '3' ? 30 : 56);
    assert.equal(out.start.active, true, 'rest started; lifts seen ' + out.seen.join(','));
    assert.equal(out.every, every, 'Level 3 rests after 10 lifts, Level 4 after 15');
    assert.ok(out.seen.length >= every && out.seen.length <= every + 1, 'after lift ' + every + ' (a story scene may finish first): ' + out.seen.length);
    assert.equal(out.start.rests, 1);
    assert.equal(out.end.active, false);
    assert.ok(out.next.done > out.end.done, 'the game carries on');
    assert.equal(said.filter(x => x === '休息三十秒，放低隻手。').length, 1);
    const i = said.indexOf('休息三十秒，放低隻手。'), j = said.indexOf('休息完，繼續。');
    assert.ok(j > i, 'the end is announced after the start');
  });
}

test('Christmas tree, Level 3: the dancing character comes after ten lifts, with the large words and the countdown', { timeout: 150000 }, async t => {
  if(!browser){ t.skip('playwright unavailable'); return; }
  const { out, said } = await play({ level: '3', theme: 'xmastree', shoulderTargetDeg: 30 }, () => {
    const r = window.__r, qa = window.__qa, o = { seen: [] };
    let s = r.st();
    for(let k = 0; k < 14 && !(s.shown > 0); k++){ s = r.lift(); o.seen.push(s.lifts); }
    o.start = s; o.story = qa.xmasStory.state();
    r.ramp(0, 40, 20); r.pose(40, 20); r.ramp(40, 0, 20); o.during = r.st();   // a lift while the character dances
    o.shownSeen = [];
    let n = 0; while(r.st().shown > 0 && n < 1500){ r.pose(0, 1); n++; if(n % 90 === 0) o.shownSeen.push(r.st().shown); }
    o.end = r.st(); o.next = r.lift(); o.next2 = r.lift();
    return o;
  });
  assert.ok(out.start.shown > 0, 'countdown shown; lifts seen ' + out.seen.join(','));
  assert.ok(out.seen.length >= 10 && out.seen.length <= 12, 'after ten lifts: ' + out.seen.length);
  assert.equal(out.start.active, false, 'the dance itself is the rest');
  assert.equal(out.start.title, '休息 30 秒');
  assert.equal(out.story.danceCount, 1);
  assert.equal(out.during.lifts, 0, 'a lift during the dance is not counted towards the next rest');
  assert.equal(out.during.done, out.start.done, 'a lift during the dance does not add to the count on screen');
  for(let i = 1; i < out.shownSeen.length; i++) assert.ok(out.shownSeen[i] <= out.shownSeen[i - 1]);
  assert.equal(out.end.shown, 0);
  assert.ok(out.next2.lifts >= 1, 'counting starts again');
  assert.equal(said.filter(x => x === '休息三十秒，放低隻手。').length, 1);
});

test('basketball, Level 4 with 10 chosen: rests after ten lifts', { timeout: 150000 }, async t => {
  if(!browser){ t.skip('playwright unavailable'); return; }
  const { out } = await play({ level: '4', theme: 'basketball', shoulderTargetDeg: 60, shoulderRestEvery: 10 }, peak => {
    const r = window.__r, o = { seen: [], every: window.__qa.shoulderRest.state().every };
    let s = r.st();
    for(let k = 0; k < 13 && !s.active; k++){ s = r.lift(peak); o.seen.push(s.lifts); }
    o.start = s;
    return o;
  }, 56);
  assert.equal(out.every, 10);
  assert.equal(out.start.active, true, 'rest started; lifts seen ' + out.seen.join(','));
  assert.ok(out.seen.length >= 10 && out.seen.length <= 11, 'after the tenth lift: ' + out.seen.length);
});

test('Christmas tree, Level 4: the dancing character comes after fifteen lifts (in the middle of the second tree) and the game carries on', { timeout: 150000 }, async t => {
  if(!browser){ t.skip('playwright unavailable'); return; }
  const { out } = await play({ level: '4', theme: 'xmastree', shoulderTargetDeg: 60 }, () => {
    const r = window.__r, qa = window.__qa, o = { seen: [] };
    let s = r.st();
    for(let k = 0; k < 20 && !(s.shown > 0); k++){ s = r.lift(56); o.seen.push(s.lifts); }
    o.start = s; o.story = qa.xmasStory.state();
    let n = 0; while(r.st().shown > 0 && n < 1500){ r.pose(0, 1); n++; }
    o.end = r.st(); o.next = r.lift(56); o.next2 = r.lift(56);
    return o;
  }, 56);
  assert.ok(out.start.shown > 0, 'countdown shown; lifts seen ' + out.seen.join(','));
  assert.ok(out.seen.length >= 15 && out.seen.length <= 18, 'after fifteen lifts: ' + out.seen.length);
  assert.ok(!out.seen.slice(0, 14).some((v, i) => v === 0 && i >= 9), 'no rest at the tenth lift: ' + out.seen.join(','));
  assert.equal(out.start.title, '休息 30 秒');
  assert.equal(out.story.danceCount, 1);
  assert.equal(out.end.shown, 0);
  assert.ok(out.next2.done > out.end.done, 'the game carries on');
});

test('Christmas tree, Level 3: when the tenth lift finishes the tree, the rest follows the celebration and comes before the next tree', { timeout: 150000 }, async t => {
  if(!browser){ t.skip('playwright unavailable'); return; }
  const { out, said } = await play({ level: '3', theme: 'xmastree', shoulderTargetDeg: 30 }, () => {
    const r = window.__r, qa = window.__qa, o = { rows: [] };
    const step = () => qa.xmasStory.state().step || {};
    // lift only when the game asks for a lift, so every lift hangs something: ten lifts finish one tree
    const waitForLift = () => { let n = 0; while(n < 900 && !(step().kind === 'rep' && n > 12) && !(r.st().shown > 0)){ r.pose(0, 1); n++; } };
    for(let k = 0; k < 12 && !(r.st().shown > 0); k++){
      waitForLift(); if(r.st().shown > 0) break;
      const s = r.lift(null, 3500), x = qa.xmasStory.state();
      o.rows.push({ lifts: s.lifts, done: s.done, reps: x.repsDone, rounds: x.rounds, cut: step().cut || '' });
    }
    waitForLift();
    o.start = r.st(); o.story = qa.xmasStory.state();
    r.ramp(0, 40, 20); r.pose(40, 20); r.ramp(40, 0, 20); o.during = r.st();
    let n = 0; while(r.st().shown > 0 && n < 1500){ r.pose(0, 1); n++; }
    r.pose(0, 200);
    o.after = qa.xmasStory.state(); o.afterSt = r.st();
    waitForLift(); o.next = r.lift(null, 3500); o.nextStory = qa.xmasStory.state();
    return o;
  });
  const tenth = out.rows[9];
  assert.equal(out.rows.length, 10, 'ten lifts: ' + JSON.stringify(out.rows));
  assert.deepEqual({ lifts: tenth.lifts, rounds: tenth.rounds, cut: tenth.cut }, { lifts: 10, rounds: 1, cut: 'done' }, 'the tenth lift finishes the tree and the celebration plays first');
  assert.ok(out.start.shown > 0 && out.start.title === '休息 30 秒');
  assert.equal(out.story.step.cut, 'dance');
  assert.equal(out.story.rounds, 1, 'still in front of the finished tree');
  assert.equal(out.story.danceCount, 1);
  assert.equal(out.start.lifts, 0);
  assert.equal(out.during.done, out.start.done, 'a lift during the rest is not counted');
  assert.equal(out.afterSt.shown, 0);
  assert.equal(out.after.repsDone, 0, 'a new tree after the rest');
  assert.equal(out.nextStory.repsDone, 1, 'the next lift decorates the new tree');
  assert.equal(out.next.lifts, 1);
  assert.equal(said.filter(x => x === '休息三十秒，放低隻手。').length, 1);
  assert.ok(said.indexOf('聖誕樹佈置好喇，聖誕快樂！') < said.indexOf('休息三十秒，放低隻手。'), 'celebration first, then the rest');
});

test('gear button in a real page: only the gear at the top right at the start, the buttons show after a press and hide after another', { timeout: 180000 }, async t => {
  if(!browser){ t.skip('playwright unavailable'); return; }
  for(const vp of [{ width: 1413, height: 653 }, { width: 390, height: 844 }, { width: 820, height: 1180 }, { width: 1180, height: 820 }]){
    const context = await browser.newContext({ viewport: vp });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'domcontentloaded' });
    try{
      const look = () => page.evaluate(() => {
        const box = s => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom }; };
        const hit = (a, b) => a.w > 0 && b.w > 0 && a.x < b.r && b.x < a.r && a.y < b.b && b.y < a.b;
        const names = ['#btnGameMusic', '#btnGameBack', '#btnSelfieBackground', '#btnGameRest', '#btnGameStop'];
        const gear = box('#btnControlsGear'), lang = box('.language-switcher');
        const buttons = names.map(box), all = [gear, lang, ...buttons];
        const left = ['.hud .hud-item:nth-child(3)', '.hud .hud-item:nth-child(4)', '#level4CalibBar'].map(box);
        const overlap = [];
        for(let i = 0; i < all.length; i++) for(let j = i + 1; j < all.length; j++) if(hit(all[i], all[j])) overlap.push(i + '-' + j);
        // the opened row must not cover the count and the time (the phone angle tag sits where it always did)
        for(let i = 0; i < all.length; i++) for(let j = 0; j < 2; j++) if(hit(all[i], left[j])) overlap.push(i + '-left' + j);
        return { gear, lang: lang.w, buttons: buttons.map(b => b.w), left: left.map(b => b.w), overlap,
          inView: all.every(b => b.w === 0 || (b.x >= 0 && b.r <= innerWidth && b.y >= 0)),
          expanded: document.getElementById('btnControlsGear').getAttribute('aria-expanded') };
      });
      await page.evaluate(() => window.__qa.startGame({ level: '3', theme: 'bowlinglane', duration: 600, affectedSide: 'right', shoulderTargetDeg: 30, dwellMs: 0 }));
      await page.waitForTimeout(300);
      const closed = await look();
      assert.ok(closed.gear.w >= 44 && closed.gear.h >= 44, 'the gear is large enough to press');
      assert.equal(closed.expanded, 'false');
      assert.deepEqual(closed.buttons, [0, 0, 0, 0, 0], 'no other button at the top right at the start');
      assert.equal(closed.lang, 0, 'the language button is tucked away too');
      assert.ok(closed.left.every(w => w > 10), 'count, time and the angle tag show from the start: ' + closed.left);
      assert.ok(closed.gear.r <= vp.width && closed.gear.x > vp.width / 2, 'the gear sits at the top right');
      await page.click('#btnControlsGear');
      const open = await look();
      assert.equal(open.expanded, 'true');
      assert.ok(open.buttons[0] >= 40 && open.buttons[1] >= 44 && open.buttons[3] >= 44 && open.buttons[4] >= 44, 'music, back, pause/rest and stop show: ' + open.buttons);
      assert.equal(open.buttons[2], 0, 'no selfie button in Level 3');
      assert.ok(open.lang >= 40, 'the language button shows');
      assert.deepEqual(open.gear, closed.gear, 'the gear does not move when it opens');
      assert.ok(open.left.every(w => w > 10));
      assert.deepEqual(open.overlap, [], 'nothing overlaps at ' + vp.width + '×' + vp.height);
      assert.ok(open.inView, 'every button is inside the screen');
      await page.click('#btnControlsGear');
      const again = await look();
      assert.equal(again.expanded, 'false');
      assert.deepEqual(again.buttons, [0, 0, 0, 0, 0]);
      assert.equal(again.lang, 0);
      // a new game starts closed even if the last one was left open; Level 5 / 6 have the gear too
      await page.click('#btnControlsGear');
      await page.evaluate(() => window.__qa.startGame({ level: '5', theme: 'dimsum', duration: 600, affectedSide: 'right' }));
      await page.waitForTimeout(300);
      const five = await look();
      assert.equal(five.expanded, 'false');
      assert.deepEqual(five.buttons, [0, 0, 0, 0, 0]);
      await page.click('#btnControlsGear');
      const fiveOpen = await look();
      assert.ok(fiveOpen.buttons[2] >= 44, 'the selfie button shows with the others where it applies');
      assert.deepEqual(fiveOpen.overlap, [], 'nothing overlaps with the selfie button at ' + vp.width + '×' + vp.height);
      assert.ok(fiveOpen.inView);
      // the opened buttons work: pause/rest pauses, and the game can be left
      await page.click('#btnGameRest');
      assert.equal(await page.evaluate(() => document.getElementById('sessionRestOverlay').classList.contains('show')), true);
      await page.click('#btnSessionRestResume');   // the way back is on the rest screen itself, not behind the gear
      assert.equal(await page.evaluate(() => document.getElementById('sessionRestOverlay').classList.contains('show')), false);
      await page.click('#btnGameBack');
      await page.waitForTimeout(200);
      assert.notEqual(await page.evaluate(() => document.documentElement.dataset.screen), 'game');
      assert.ok(await page.evaluate(() => document.querySelector('.language-switcher').getBoundingClientRect().width) >= 40, 'the language button shows outside the game');
      assert.deepEqual(errors, []);
    }finally{
      await context.close();
    }
  }
});

test('Level 5 and Level 6 have no such rest', { timeout: 60000 }, async t => {
  if(!browser){ t.skip('playwright unavailable'); return; }
  const context = await browser.newContext({ viewport: { width: 1413, height: 653 } });
  const page = await context.newPage();
  await page.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'domcontentloaded' });
  try{
    const out = await page.evaluate(() => {
      const qa = window.__qa, o = {};
      qa.startGame({ level: '67', level6Task: 'cards', duration: 300, affectedSide: 'right' });
      qa.shoulderRest.setLifts(30);
      for(let i = 0; i < 30; i++) window.advanceTime(33, 1);
      o.six = qa.shoulderRest.state();
      return o;
    });
    assert.equal(out.six.active, false);
    assert.equal(out.six.due, false);
    assert.equal(out.six.shown, 0);
  }finally{
    await context.close();
  }
});

test('settings page: the card shows for Level 3 / 4 only and the choice is used', { timeout: 60000 }, async t => {
  if(!browser){ t.skip('playwright unavailable'); return; }
  const context = await browser.newContext({ viewport: { width: 1413, height: 653 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'domcontentloaded' });
  try{
    const out = await page.evaluate(() => {
      const qa = window.__qa, o = {};
      const card = () => document.getElementById('shoulderRestCard');
      const label = () => document.getElementById('shoulderRestEveryLabel').textContent;
      const row = () => { const e = document.getElementById('shoulderRestEveryOptions'); return !e.hidden && e.offsetHeight > 0; };   // really on screen
      qa.selectLevel('3'); qa.selectActivity('bowlinglane'); o.l3 = !card().hidden; o.preview = document.getElementById('preview-shoulder-rest').textContent;
      o.label3 = label(); o.every3 = qa.shoulderRest.state().every; o.row3 = row();
      document.querySelector('[data-shoulder-rest="20"]').click();
      o.preview20 = document.getElementById('preview-shoulder-rest').textContent;
      o.pressed20 = document.querySelector('[data-shoulder-rest="20"]').getAttribute('aria-pressed');
      o.sec20 = qa.shoulderRest.state().sec;
      document.querySelector('[data-shoulder-rest="30"]').click();
      o.sec30 = qa.shoulderRest.state().sec;
      qa.selectLevel('4'); qa.selectActivity('basketball'); o.l4 = !card().hidden;
      o.label4 = label(); o.every4 = qa.shoulderRest.state().every; o.row4 = row();
      document.querySelector('[data-shoulder-rest-every="10"]').click();
      o.label4ten = label(); o.every4ten = qa.shoulderRest.state().every;
      o.pressed4ten = document.querySelector('[data-shoulder-rest-every="10"]').getAttribute('aria-pressed');
      document.querySelector('[data-shoulder-rest-every="15"]').click();
      o.every4back = qa.shoulderRest.state().every;
      qa.selectLevel('3'); qa.selectActivity('cards'); o.label3again = label(); o.row3again = row();
      qa.selectLevel('5'); qa.selectActivity('dimsum'); o.l5 = !card().hidden;
      qa.selectLevel('67'); qa.selectActivity('flowers'); o.l6 = !card().hidden;
      return o;
    });
    assert.deepEqual(errors, []);
    assert.equal(out.l3, true); assert.equal(out.l4, true);
    assert.equal(out.l5, false); assert.equal(out.l6, false);
    assert.deepEqual([out.label3, out.every3], ['每 10 下休息', 10]);
    assert.deepEqual([out.label4, out.every4], ['每 15 下休息', 15]);
    assert.deepEqual([out.row3, out.row4, out.row3again], [false, true, false], 'the 10 / 15 choice shows on Level 4 only');
    assert.deepEqual([out.label4ten, out.every4ten, out.pressed4ten, out.every4back], ['每 10 下休息', 10, 'true', 15]);
    assert.equal(out.label3again, '每 10 下休息', 'back to 10 when Level 3 is chosen again');
    assert.equal(out.preview, '30 秒');
    assert.equal(out.preview20, '20 秒');
    assert.equal(out.pressed20, 'true');
    assert.equal(out.sec20, 20);
    assert.equal(out.sec30, 30);
  }finally{
    await context.close();
  }
});
