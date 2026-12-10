import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// v168 — the therapist (10 December): in the Level 6 playing cards and mahjong games the
// card should really leave the hand when the pinch is let go, above all when a card was
// (flower arranging was added the same evening, when the therapist agreed to it)
// picked by mistake and is to be put back where it was instead of going to the 放牌區.
//   - Before: a held card only dropped after both fingers had reopened to 70% of the
//     calibrated range. A hand that had simply relaxed stayed below that, so the card
//     stayed on the hand until it reached the 放牌區.
//   - Now: a relaxed hand also lets the card go. "Relaxed" = at or above the relaxed mark
//     that v130 already uses (40% of the range) AND clearly more open than the tightest
//     moment of this hold (25% of the range, both fingers moving).
//   - A light but steady pinch never drops the card. Picking up, the 70% reopen, the
//     0.4 s auto-place, the 220 ms let-go time and the「難」tier are unchanged.
//   - Mahjong: a tile group carried back to its own place and let go there is put back.
//     Letting go on the way to the 放牌區 still counts (v153).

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

// Calibrated example: fingers closed = 0.15, open = 0.85 (range 0.70).
//   pick-up mark 0.542, old let-go mark 0.64, relaxed mark 0.43, "clearly more open" = +0.175
const CAL = { calRange: 0.70, idleReopenMark: 0.15 + 0.70 * 0.40 };
const reading = (r, far) => ({ valid: true, nearRatio: r, farRatio: far == null ? r + 0.02 : far, ratio: r * 0.68 + (far == null ? r + 0.02 : far) * 0.32, ...CAL });

// The real v168 functions, with the game state supplied by the test.
function hand(opts = {}){
  const sandbox = { Math, Number, Object,
    state: { theme: opts.theme || 'cards' }, picker: { heldId: null }, carrier: { heldId: null },
    auto: opts.auto !== false, t: 0 };
  vm.createContext(sandbox);
  vm.runInContext(
    line(/const LEVEL6_HELD_RELAX_THEMES = [^\n]*\n/) + line(/const LEVEL6_HELD_RELAX_RISE = [^\n]*\n/)
    + line(/const LEVEL6_HELD_RELAX_MIN_DELTA = [^\n]*\n/) + line(/const LEVEL6_HELD_RELAX_DIGIT_SHARE = [^\n]*\n/)
    + line(/const LEVEL6_HELD_RELAX_SMOOTH_N = [^\n]*\n/) + line(/const LEVEL6_HELD_RELAX_MIN_HOLD_MS = [^\n]*\n/)
    + line(/const LEVEL6_HELD_RELAX_LATCH_MS = [^\n]*\n/) + line(/const level6HeldRelax = [^\n]*\n/)
    + 'function level6AutoPlaceEnabled(){ return auto; }\n'
    + functionSource('level6HeldRelaxApplies') + '\n' + functionSource('level6HeldRelaxReset') + '\n'
    + functionSource('level6HeldRelaxSmoothed') + '\n' + functionSource('level6HeldRelaxStep')
    + '\nthis.step = level6HeldRelaxStep; this.relax = level6HeldRelax;', sandbox);
  const h = {
    sandbox, relax: sandbox.relax,
    // flower arranging keeps what is held in `carrier`; cards and mahjong in `picker`
    hold(id){ (sandbox.state.theme === 'flowers' ? sandbox.carrier : sandbox.picker).heldId = id; return h; },
    // feed the same reading for `ms` milliseconds (one camera frame = 33 ms); returns the last answer
    feed(r, ms, far){ let out = false; for(let k = 0; k < Math.round(ms / 33); k++){ sandbox.t += 33; out = sandbox.step(r === null ? null : reading(r, far), sandbox.t); } return out; },
  };
  return h;
}

test('v168 release markers', () => {
  assert.match(sw, /^const CACHE_VERSION = "fthue-rehab-v168-20261210-level6-relax-release";/);
  assert.ok(html.includes('const LEVEL_APP_BUILD = "v168-20261210-level6-relax-release";'));
  assert.match(manifest, /index\.html\?build=v168-20261210-level6-relax-release/);
  assert.match(html, /perf v168 {2}/);
});

test('a hand that has relaxed lets the card go, although it never reached the old 70% reopen', () => {
  for(const theme of ['cards', 'mahjong']){
    const h = hand({ theme });
    h.feed(0.60, 300);                          // nothing held yet
    h.hold('c1');
    assert.equal(h.feed(0.20, 500), false, 'pinching: the card stays on the hand');
    // relaxed to 0.48: below the pick-up mark (0.542) and far below the old let-go mark (0.64)
    assert.equal(h.feed(0.48, 300), true, theme + ': a relaxed hand counts as let go');
  }
});

test('a light but steady pinch never drops the card', () => {
  const h = hand();
  h.hold('c1');
  // holding at 0.50, just inside the pick-up mark, with a little camera wobble
  for(let i = 0; i < 40; i++){
    assert.equal(h.feed(0.50 + (i % 3 - 1) * 0.03, 100), false, 'steady light pinch keeps the card');
  }
  // it would have to open by a quarter of the range (to 0.645 or more): that is the old 70% mark anyway
  assert.equal(h.feed(0.60, 400), false);
  assert.equal(h.feed(0.70, 300), true);
});

test('a firm pinch that only eases a little keeps the card', () => {
  const h = hand();
  h.hold('c1');
  h.feed(0.20, 400);
  assert.equal(h.feed(0.30, 600), false, 'eased, but still below the relaxed mark');
  assert.equal(h.feed(0.41, 600), false, 'still below the relaxed mark (0.43)');
  assert.equal(h.feed(0.44, 300), true, 'at the relaxed mark and clearly more open than the squeeze');
});

test('both fingers have to move: one drifting finger cannot let the card go', () => {
  const h = hand();
  h.hold('c1');
  h.feed(0.20, 400, 0.22);
  // the far finger reading jumps open, the near finger has not moved
  assert.equal(h.feed(0.21, 600, 1.20), false);
  // both fingers open
  assert.equal(h.feed(0.46, 300, 0.50), true);
});

test('the first 0.3 s after a pick-up never lets go by this rule', () => {
  const h = hand();
  h.feed(0.20, 300);
  h.hold('c1');
  h.feed(0.20, 66);
  assert.equal(h.feed(0.48, 200), false, 'too soon after the pick-up');
  assert.equal(h.feed(0.48, 200), true, 'after 0.3 s it counts');
});

test('the card just put down does not jump back while the hand is still relaxing', () => {
  const h = hand();
  h.hold('c1');
  h.feed(0.20, 400);
  assert.equal(h.feed(0.48, 300), true);
  h.hold(null);                                  // the card has gone back to its place
  assert.equal(h.feed(0.48, 500), true, 'still relaxed: the hand keeps reading as let go');
  // a real squeeze again (half-way back or more) ends it at once, so the card can be picked again
  assert.equal(h.feed(0.25, 200), false);
  assert.equal(h.relax.latchUntil, 0);
});

test('that "still let go" reading is short: after one second the ordinary rules apply again', () => {
  const h = hand();
  h.hold('c1');
  h.feed(0.20, 400);
  h.feed(0.48, 300);
  h.hold(null);
  assert.equal(h.feed(0.48, 900), true);
  assert.equal(h.feed(0.48, 300), false, 'over one second: back to the rules used when nothing is held');
});

test('each new card starts its own measurement', () => {
  const h = hand();
  h.hold('c1');
  h.feed(0.20, 400);
  h.hold(null); h.feed(0.70, 300);               // put down, hand open
  h.hold('c2');                                  // a different card, held more lightly
  h.feed(0.50, 400);
  assert.ok(Math.abs(h.relax.base.near - 0.50) < 1e-9, 'the tightest moment is measured again for the new card');
  assert.equal(h.relax.key, 'c2');
});

test('flower arranging uses the same rule (the therapist, 10 December: "Sure")', () => {
  const f = hand({ theme: 'flowers' });
  f.hold('pal0'); f.feed(0.20, 400);
  assert.equal(f.feed(0.30, 400), false, 'a light but steady pinch keeps the flower');
  assert.equal(f.feed(0.48, 400), true, 'a relaxed hand lets the flower go');
  // what cards / mahjong hold does not count in the flower game, and the other way round
  const mixed = hand({ theme: 'flowers' });
  mixed.sandbox.picker.heldId = 'c1'; mixed.feed(0.20, 400);
  assert.equal(mixed.feed(0.60, 400), false);
  assert.equal(mixed.relax.key, null);
  const cardsOnly = hand({ theme: 'cards' });
  cardsOnly.sandbox.carrier.heldId = 'pal0'; cardsOnly.feed(0.20, 400);
  assert.equal(cardsOnly.feed(0.60, 400), false);
  // the flower taken from the tray and brought back to its own place is put back, like a mahjong group
  assert.ok(html.includes("&& !level6CameBackHome(carriedWas, zones[0], flowers.palette.find(p=>p.id === carriedWas))) ev.zone = zones[0];"));
});

test('not used where it was not asked for:「難」tier, other games, and an unseen hand', () => {
  const hard = hand({ auto: false });            //「難」switches the helpers off
  hard.hold('c1'); hard.feed(0.20, 400);
  assert.equal(hard.feed(0.60, 400), false);
  const other = hand({ theme: 'laundry' });
  other.sandbox.picker.heldId = 'x1'; other.sandbox.carrier.heldId = 'x1'; other.feed(0.20, 400);
  assert.equal(other.feed(0.60, 400), false);
  const lost = hand();
  lost.hold('c1'); lost.feed(0.20, 400);
  assert.equal(lost.feed(null, 400), false, 'no reading: nothing is decided');
  assert.equal(lost.relax.key, 'c1', 'and the card is still the one being measured');
});

// ---------- mahjong: carried back to its own place = put back ----------
function table(){
  const sandbox = { Math, cursorX: -1, cursorY: -1, handDetected: true, detectionHeldGrace: false,
    gameCanvas: { width: 1413, height: 653 } };
  vm.createContext(sandbox);
  vm.runInContext(
    line(/const LEVEL6_TOWARD_FRAC = [^\n]*\n/) + line(/const level6Toward = [^\n]*\n/)
    + functionSource('level6TowardReset') + '\n' + functionSource('level6TowardDist') + '\n'
    + functionSource('level6TowardNote') + '\n' + functionSource('level6TowardNeed') + '\n'
    + functionSource('level6MovedToward') + '\n' + functionSource('level6CameBackHome')
    + '\nthis.note = level6TowardNote; this.moved = level6MovedToward; this.home = level6CameBackHome;', sandbox);
  const zone = { x: 1236, y: 385, w: 353, h: 457 };
  const slot = { id: 'g0', x: 300, y: 300, r: 110 };
  const at = (x, y) => { sandbox.cursorX = x; sandbox.cursorY = y; sandbox.note('g0', zone); };
  return { zone, slot, at, moved: () => sandbox.moved('g0'), home: () => sandbox.home('g0', zone, slot) };
}

test('mahjong: carried towards the 放牌區, brought back to its own place and let go there = put back', () => {
  const t = table();
  t.at(300, 300); t.at(500, 300); t.at(700, 310);
  assert.equal(t.moved(), true);
  t.at(320, 305);                                // back over its own place
  assert.equal(t.moved(), true, 'the hand did go towards the 放牌區 earlier');
  assert.equal(t.home(), true, 'but it came back: the group is put back');
});

test('mahjong: letting go on the way still counts, even after only a small move (v153 unchanged)', () => {
  const t = table();
  t.at(300, 300); t.at(345, 300);                // 45 px towards the 放牌區 (need = 6% of 653 = 39 px)
  assert.equal(t.moved(), true);
  assert.equal(t.home(), false, 'still over the starting place but nearer the 放牌區: counts as placed');
  const far = table();
  far.at(300, 300); far.at(700, 300); far.at(650, 560);
  assert.equal(far.home(), false, 'let go somewhere else: counts as before');
  const drop = table();
  drop.at(300, 300); drop.at(600, 300); drop.at(250, 560);   // the arm sinks away from its own place
  assert.equal(drop.home(), false, 'not back on its own place: counts as before');
});

test('source wiring: where the new rule sits, and what stays untouched', () => {
  // the relaxed-hand rule runs on the bare three-finger reading, before the stabiliser
  const hook = html.indexOf('if(!isLevel6RealToolTask() && level6HeldRelaxStep(pinch, nowMs()) && pinch.isPinching){');
  const stab = html.indexOf("const pinchHeld = stabiliseDetectedGesture(pinch.isPinching, 'pinch');");
  assert.ok(hook > 0 && stab > hook);
  assert.ok(html.includes('calRange: Math.max(0.025, (exit - enter) / 0.14),'));
  assert.ok(html.includes("const LEVEL6_HELD_RELAX_THEMES = ['cards','mahjong','flowers'];"));
  assert.ok(html.includes('const LEVEL6_HELD_RELAX_RISE = 0.25;'));
  assert.ok(functionSource('level6HeldRelaxApplies').includes('level6AutoPlaceEnabled() && LEVEL6_HELD_RELAX_THEMES.includes(state.theme)'));
  assert.ok(functionSource('resetToolPinchAdapt').includes('level6HeldRelaxReset();'));
  // mahjong uses the put-back rule; cards keep their own rule (only the wanted suit is taken on the way)
  assert.ok(html.includes("&& !level6CameBackHome(heldWas, affectedSelectionZone(), items.find(it=>it.id === heldWas))) hit = heldWas;"));
  assert.ok(html.includes('if(was && !was.gone && was.suit === cards.suit) hit = heldWas;'));
  // every existing mark and timer is as before
  for(const s of ['const PINCH_ENTER = 0.58;', 'const PINCH_EXIT  = 0.62;', 'const PINCH_OPEN  = 0.66;',
    'const LEVEL6_AUTO_PLACE_MS = 400;', 'const PUBLIC_BARE_REOPEN_PREP_MS = 300;',
    'const PUBLIC_BARE_IDLE_REOPEN_RANGE = 0.40;', 'const LEVEL6_SQUEEZED_PICK_MS = 300;',
    'const LEVEL6_SQUEEZED_PICK_SLOW_MS = 900;', 'const LEVEL6_TOWARD_FRAC = 0.06, LEVEL6_TOWARD_SHARE = 0.30;',
    'thresholds.personalPinchEnter = closedMean + gap * 0.56;', 'thresholds.personalPinchExit = closedMean + gap * 0.70;']){
    assert.ok(html.includes(s), s);
  }
  assert.match(html, /const PUBLIC_RELEASE_HOLD_MS = 220;/);
  const pinchFn = functionSource('computePinchState');
  assert.ok(pinchFn.includes('const bothReopened = (indexRatio >= exit && middleRatio >= exit)'));
  assert.ok(pinchFn.includes(': (bothClearlyClosed || asymmetricLightClose);'));
});
