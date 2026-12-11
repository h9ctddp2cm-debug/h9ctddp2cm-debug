import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';

// v169 — the therapist (11 December): 「錯嘅牌唔好咁容易夾囉」 (Level 6 playing cards).
//   - Before: a card of another suit was picked up exactly as easily as a wanted card:
//     the voice said 「夾住」 on it, and a squeezing hand that paused on it for 0.3 s took it.
//   - Now, only for a card of another suit:
//       * it is taken only after the squeeze has stayed on it for 1.5 s;
//       * between a wanted card and another card, the wanted card wins;
//       * the voice does not say 「夾住」 on it.
//   - A wanted card is picked up exactly as before. No points are taken, there is no
//     error sound and no new wording. Mahjong, flower arranging, Level 5 and the other
//     flow are not changed.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = readFileSync(path.join(root, 'service-worker.js'), 'utf8');
const manifest = readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');

function functionSource(name){
  const start = html.indexOf('\nfunction ' + name + '(');
  assert.ok(start >= 0, 'function ' + name + ' exists');
  const end = html.indexOf('\n}\n', start);
  return html.slice(start + 1, end + 2);
}
function line(pattern){
  const m = html.match(pattern);
  assert.ok(m, String(pattern));
  return m[0];
}

// The real v169 functions, with the game state supplied by the test.
function table(opts = {}){
  const sandbox = { Math, Number,
    state: { theme: opts.theme || 'cards' }, research: { active: !!opts.otherFlow },
    cards: { suit: 'H' }, level6: opts.level6 !== false, grasp: opts.grasp !== false,
    quick: opts.quick !== false, still: opts.still !== false,
    cursorX: 0, cursorY: 0, isGrasping: true };
  vm.createContext(sandbox);
  vm.runInContext(
    line(/const LEVEL6_WRONG_CARD_PICK_MS = [^\n]*\n/) + line(/const LEVEL6_WRONG_CARD_REACH = [^\n]*\n/)
    + line(/const LEVEL6_SQUEEZED_PICK_MS = [^\n]*\n/) + line(/const LEVEL6_SQUEEZED_PICK_SLOW_MS = [^\n]*\n/)
    + 'function isLevel6(){ return level6; }\nfunction isGraspStyleMode(){ return grasp; }\n'
    + 'function level6QuickReadyEnabled(){ return quick; }\nfunction isStill(){ return still; }\n'
    + 'function pickupContactRadius(r, m){ return r + 30 + m + 34; }\nfunction selTol(){ return 86; }\nfunction level5EasyReach(){ return 0; }\n'
    + functionSource('level6WrongCard') + '\n' + functionSource('level6WrongCardHandicap') + '\n'
    + functionSource('level6SqueezedPickPoll') + '\n' + functionSource('nearestItem')
    + '\nthis.wrong = level6WrongCard; this.poll = level6SqueezedPickPoll; this.nearest = nearestItem;', sandbox);
  return sandbox;
}
// the same places as on the department computer: cards 217 px apart, radius 99
const HEART = { id: 'heart', suit: 'H', x: 740, y: 282, r: 99 };
const CLUB = { id: 'club', suit: 'C', x: 523, y: 282, r: 99 };
const DIAMOND = { id: 'diamond', suit: 'D', x: 306, y: 282, r: 99 };
const at = (t, x, y) => { t.cursorX = x; t.cursorY = y; const hit = t.nearest([DIAMOND, CLUB, HEART]); return hit && hit.id; };
// how long a squeezing hand has to rest on a card before it is taken (33 ms camera frames)
function restUntilPicked(t, card, maxMs = 3000){
  const ctl = { sqId: null, sqStart: 0 };
  for(let now = 1000; now <= 1000 + maxMs; now += 33){
    if(t.poll(ctl, card, now, true)) return now - 1000;
  }
  return -1;
}

test('v169 release markers', () => {
  assert.match(sw, /^const CACHE_VERSION = "fthue-rehab-v169-20261211-wrong-card-pick";/);
  assert.ok(html.includes('const LEVEL_APP_BUILD = "v169-20261211-wrong-card-pick";'));
  assert.match(manifest, /index\.html\?build=v169-20261211-wrong-card-pick/);
  assert.match(html, /perf v169 {2}/);
});

test('"a card of another suit" means exactly that, and only in Level 6 playing cards', () => {
  const t = table();
  assert.equal(t.wrong(CLUB), true);
  assert.equal(t.wrong(DIAMOND), true);
  assert.equal(t.wrong(HEART), false, 'the wanted suit is never slowed down');
  assert.equal(t.wrong(null), false);
  assert.equal(t.wrong({ id: 'tiles', x: 0, y: 0, r: 60 }), false, 'a piece without a suit');
  assert.equal(table({ theme: 'mahjong' }).wrong(CLUB), false);
  assert.equal(table({ theme: 'flowers' }).wrong(CLUB), false);
  assert.equal(table({ level6: false }).wrong(CLUB), false, 'Level 5 cards are not changed');
  assert.equal(table({ otherFlow: true }).wrong(CLUB), false, 'the other flow is not changed');
});

test('a squeezing hand resting on a wanted card takes it as before: 0.3 s still, 0.9 s when trembling', () => {
  const rest = restUntilPicked(table(), HEART);
  assert.ok(rest >= 300 && rest <= 333, 'still hand: ' + rest);
  const trembling = restUntilPicked(table({ still: false }), HEART);
  assert.ok(trembling >= 900 && trembling <= 933, 'trembling hand: ' + trembling);
});

test('a squeezing hand resting on a card of another suit takes it only after 1.5 s', () => {
  for(const still of [true, false]){
    const rest = restUntilPicked(table({ still }), CLUB);
    assert.ok(rest >= 1500 && rest <= 1533, 'still=' + still + ': ' + rest);
  }
  // leaving the card and coming back starts again
  const t = table(), ctl = { sqId: null, sqStart: 0 };
  assert.equal(t.poll(ctl, CLUB, 1000, true), false);
  assert.equal(t.poll(ctl, CLUB, 2400, true), false, '1.4 s is not enough');
  assert.equal(t.poll(ctl, HEART, 2433, true), false, 'moved on to the wanted card: its own short wait starts');
  assert.equal(t.poll(ctl, HEART, 2766, true), true, 'and it is taken after 0.3 s');
  assert.equal(t.poll(ctl, CLUB, 2800, true), false, 'back on the other card: the 1.5 s starts again');
  assert.equal(t.poll(ctl, CLUB, 4200, true), false);
  assert.equal(t.poll(ctl, CLUB, 4300, true), true);
});

test('between a wanted card and another card, the wanted card wins; squarely on the other card is still that card', () => {
  const t = table();
  assert.equal(at(t, 740, 282), 'heart');
  assert.equal(at(t, 523, 282), 'club', 'squarely on the other card');
  assert.equal(at(t, 306, 282), 'diamond');
  // half way is 631.5; before v169 everything left of it was the club
  assert.equal(at(t, 620, 282), 'heart', 'a little nearer the club, but in between');
  assert.equal(at(t, 612, 282), 'heart');
  assert.equal(at(t, 600, 282), 'club', 'clearly on the club');
  // two cards of other suits: the nearer one, as before
  assert.equal(at(t, 400, 282), 'diamond');
  assert.equal(at(t, 430, 282), 'club');
  // a hand that touches nothing still touches nothing
  assert.equal(at(t, 1300, 600), null);
});

test('where this is not used, the nearest piece is chosen exactly as before', () => {
  for(const opts of [{ theme: 'mahjong' }, { level6: false }, { otherFlow: true }]){
    const t = table(opts);
    assert.equal(at(t, 620, 282), 'club', JSON.stringify(opts));
    const rest = restUntilPicked(t, CLUB);
    assert.ok(rest >= 300 && rest <= 333, JSON.stringify(opts) + ' ' + rest);
  }
});

test('source wiring: where the new rule sits, and what stays untouched', () => {
  const has = s => html.includes(s);
  assert.ok(has('const LEVEL6_WRONG_CARD_PICK_MS = 1500;'));
  assert.ok(has('const LEVEL6_WRONG_CARD_REACH = 0.5;'));
  // the contact area itself is not smaller: only the choice between two touched cards changed
  assert.ok(has('const rank = d + level6WrongCardHandicap(it);'));
  assert.ok(has('if(d <= tol && rank < bd){ bd = rank; best = it; }'));
  // the voice cue is skipped on a card of another suit
  assert.ok(has('const wrongCard = level6WrongCard(best);'));
  assert.ok(has('if(!wrongCard) updatePublicPatientVoiceGuide({\n      phase:\'contact\',item:best,touching:true,'));
  // the open → squeeze route waits the same 1.5 s, and needs the squeeze itself
  assert.ok(has('if((this.arriveArmed || wrongCard) && !isGrasping){ this.graspStart = 0; this.graspId = null; return null; }'));
  assert.ok(has('const holdMs = wrongCard ? LEVEL6_WRONG_CARD_PICK_MS : advancedGraspHoldMs();'));
  // nothing else was touched
  assert.ok(has('const LEVEL6_SQUEEZED_PICK_MS = 300;'));
  assert.ok(has('const LEVEL6_SQUEEZED_PICK_SLOW_MS = 900;'));
  assert.ok(has('const LEVEL6_ARRIVE_ARM_MS = 100;'));
  assert.ok(has('const LEVEL6_QUICK_READY_ARRIVE_MS = 100;'));
  assert.match(html, /PUBLIC_LEVEL6_GRASP_HOLD_MS = 80\b/);
  assert.match(html, /PINCH_ENTER = 0\.58\b/);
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

async function play(grip, steps){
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
    const out = await page.evaluate(({ grip, steps }) => {
      window.__qa.startGame({ level: '67', level6Task: 'cards', duration: 60, affectedSide: 'right', ...(grip ? { level6Grip: grip } : {}) });
      const l = window.__qa.level67Layout();
      const W = l.canvas.width, H = l.canvas.height;
      const wanted = l.items.find(it => it.type === 'card');
      const other = l.items.find(it => it.type === 'card_other');
      const pos = { wanted, other, away: { x: 40, y: H - 50 } };
      const out = {};
      const seen = {};   // the id of the card under the hand, as the game itself reports it
      const first = window.__said.length;
      for(const [tag, where, posture, frames] of steps){
        const p = pos[where];
        let st;
        for(let i = 0; i < frames; i++){
          window.__qa.setLevel6ToolFrame({ gesture: posture, stepMs: 33,
            poseMissing: ['shoulder', 'elbow', 'wrist'], nx: p.x / W, ny: p.y / H });
          st = window.__qa.level6ToolState();
          if(st.picker && st.picker.hoverId && where !== 'away') seen[where] = st.picker.hoverId;
        }
        const g = window.__qa.state();
        out[tag] = { held: st.held, score: g.score, wrong: g.wrongCount, said: window.__said.slice(first) };
      }
      out.otherId = seen.other || null; out.wantedId = seen.wanted || null;
      return out;
    }, { grip, steps });
    assert.deepEqual(errors, []);
    return out;
  }finally{
    await context.close();
  }
}

for(const grip of ['easy', 'medium']){
  test('cards e2e (' + grip + '): a squeezing hand pausing on a card of another suit does not take it; staying 1.5 s still does', async t => {
    if(!browser) return t.skip('playwright unavailable');
    const out = await play(grip, [
      ['start', 'away', 'closed', 8],
      ['pause', 'other', 'closed', 30],   // 1 s on a card of another suit
      ['stay', 'other', 'closed', 22],    // 1.7 s in all
    ]);
    assert.equal(out.pause.held, null, 'a 1 s pause does not take it');
    assert.equal(out.pause.score, 0);
    assert.equal(out.pause.wrong, 0, 'nothing is counted against the player');
    assert.equal(out.pause.said.includes('夾住'), false);
    assert.ok(out.otherId);
    assert.equal(out.stay.held, out.otherId, 'a deliberate 1.5 s squeeze still takes it');
  });

  test('cards e2e (' + grip + '): passing over a card of another suit, then resting on a wanted card, takes the wanted card', async t => {
    if(!browser) return t.skip('playwright unavailable');
    const out = await play(grip, [
      ['start', 'away', 'closed', 8],
      ['over', 'other', 'closed', 20],    // 0.66 s — before v169 this took the card
      ['rest', 'wanted', 'closed', 16],   // 0.5 s
    ]);
    assert.equal(out.over.held, null);
    assert.ok(out.wantedId && out.wantedId !== out.otherId);
    assert.equal(out.rest.held, out.wantedId);
    assert.equal(out.rest.wrong, 0);
  });
}

for(const grip of ['easy', 'medium', 'hard']){
  test('cards e2e (' + grip + '): the voice says 「夾住」 on a wanted card only; open → squeeze takes a wanted card at once and another card after 1.5 s', async t => {
    if(!browser) return t.skip('playwright unavailable');
    const other = await play(grip, [
      ['open', 'other', 'open', 20],
      ['squeeze', 'other', 'closed', 30],   // 1 s
      ['stay', 'other', 'closed', 22],      // 1.7 s in all
    ]);
    assert.equal(other.open.said.includes('夾住'), false, 'no cue on a card of another suit');
    assert.equal(other.squeeze.held, null);
    assert.ok(other.otherId);
    assert.equal(other.stay.held, other.otherId);
    const wanted = await play(grip, [
      ['open', 'wanted', 'open', 20],
      ['squeeze', 'wanted', 'closed', 8],   // 0.26 s
    ]);
    assert.ok(wanted.open.said.includes('夾住'), 'the cue on a wanted card is as before');
    assert.ok(wanted.wantedId);
    assert.equal(wanted.squeeze.held, wanted.wantedId);
  });
}
