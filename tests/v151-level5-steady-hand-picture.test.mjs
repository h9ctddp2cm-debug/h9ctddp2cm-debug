// v151: in Level 5 the hand picture (open palm / fist) must stay put while the hand is still.
// A half-closed hand used to satisfy the "two fingers curled" rule and the "two fingers reopened"
// rule in the same frame, so the picture switched about four times a second.
// These tests drive the same path a camera frame takes: landmarks -> hand reading -> game frame.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pageUrl = pathToFileURL(path.join(root, 'index.html')).href;
const html = readFileSync(path.join(root, 'index.html'), 'utf8');

let browser;
before(async () => {
  try {
    const { chromium } = await import('playwright');
    browser = await chromium.launch();
  } catch (error) {
    browser = null;
    console.warn('playwright unavailable; v151 steady hand tests skipped:', error.message);
  }
});
after(async () => { if (browser) await browser.close(); });

// Finger order everywhere below: thumb, index, middle, ring, little.
// Each number is fingertip-to-wrist divided by knuckle-to-wrist (about 1.9 = straight, 1.2 = curled).
const OPEN = [2.2, 1.95, 1.95, 1.9, 1.85];
const FIST = [1.2, 1.15, 1.15, 1.15, 1.15];
const THUMB_INDEX_CURLED = [1.3, 1.4, 1.9, 1.9, 1.85];
const THUMB_LITTLE_CURLED = [1.2, 1.9, 1.9, 1.8, 1.3];
const RING_LITTLE_CURLED = [2.1, 1.9, 1.9, 1.3, 1.3];
const THREE_FINGER_HOLD = [1.3, 1.3, 1.3, 1.8, 1.8];

async function withGame(fn, opts) {
  const o = opts || {};
  const context = await browser.newContext({ viewport: { width: 1413, height: 653 } });
  await context.addInitScript(() => {
    try {
      const s = window.speechSynthesis;
      s.speak = u => { setTimeout(() => { try { u.onend && u.onend({}); } catch (e) { /* ignore */ } }, 0); };
      s.cancel = () => {};
    } catch (e) { /* ignore */ }
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error));
  await page.goto(pageUrl, { waitUntil: 'load' });
  await page.waitForTimeout(300);
  await page.evaluate(async (options) => {
    const qa = window.__qa;
    qa.startGame({ level: '5', theme: options.theme || 'fridge', duration: 300, affectedSide: 'right' });
    await new Promise(r => setTimeout(r, 300));
    window.requestAnimationFrame = () => 0;
    const cv = document.getElementById('gameCanvas');
    const ctx = cv.getContext('2d');
    const orig = ctx.fillText.bind(ctx);
    const drawn = [];
    ctx.fillText = (t, x, y, ...a) => {
      if (t === '✊🏻' || t === '✋🏻') drawn.push(t === '✊🏻' ? 'F' : 'P');
      return orig(t, x, y, ...a);
    };
    const hand = ratios => {
      const w = { x: 0.5, y: 0.8 };
      const k = [[-0.07, -0.06], [-0.05, -0.18], [-0.015, -0.19], [0.02, -0.18], [0.05, -0.16]];
      const pairs = [[2, 4], [5, 8], [9, 12], [13, 16], [17, 20]];
      const lm = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.7, z: 0 }));
      lm[0] = { x: w.x, y: w.y, z: 0 };
      lm[1] = { x: w.x - 0.04, y: w.y - 0.03, z: 0 };
      pairs.forEach(([m, t], i) => {
        lm[m] = { x: w.x + k[i][0], y: w.y + k[i][1], z: 0 };
        lm[t] = { x: w.x + k[i][0] * ratios[i], y: w.y + k[i][1] * ratios[i], z: 0 };
        for (let j = m + 1; j < t; j++) {
          const f = (j - m) / (t - m);
          lm[j] = { x: lm[m].x + (lm[t].x - lm[m].x) * f, y: lm[m].y + (lm[t].y - lm[m].y) * f, z: 0 };
        }
      });
      return { landmarks: [lm], handednesses: [[{ categoryName: 'Right', score: 0.99 }]] };
    };
    let seed = 12345;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const switches = s => { let n = 0; for (let i = 1; i < s.length; i++) if (s[i] !== s[i - 1]) n++; return n; };
    // Show one posture for `frames` camera frames (30 a second). `wobble` shakes every finger a little.
    const show = (ratios, frames, wobble) => {
      const seq = [];
      const from = drawn.length;
      for (let f = 0; f < frames; f++) {
        const now = wobble ? ratios.map(r => r + (rnd() * 2 - 1) * wobble) : ratios;
        const r = qa.interpretHand(hand(now));
        if (r.detected) qa.setHand(0.5, 0.35, r.isGrasping, r.isOpenPrep);
        window.advanceTime(33, 1);
        seq.push(r.detected ? (r.isGrasping ? 'F' : 'P') : '-');
      }
      const picture = drawn.slice(from).join('');
      return { state: seq.join(''), last: seq[seq.length - 1], switches: switches(seq), picture, pictureSwitches: switches(picture) };
    };
    // The camera loses the hand for `frames` frames.
    const lose = frames => { for (let f = 0; f < frames; f++) { qa.clearHand(); window.advanceTime(33, 1); } };
    window.__steady = { show, lose, hand };
  }, o);
  try {
    await fn(page);
    assert.deepEqual(errors, [], 'no page errors');
  } finally {
    await context.close();
  }
}

test('a hand that does not move keeps one picture, whatever its shape', async t => {
  if (!browser) return t.skip('playwright unavailable');
  await withGame(async page => {
    const result = await page.evaluate(postures => {
      const out = {};
      for (const [name, ratios] of Object.entries(postures)) out[name] = window.__steady.show(ratios, 90);
      return out;
    }, {
      open: OPEN, fist: FIST,
      thumbLittle: THUMB_LITTLE_CURLED, ringLittle: RING_LITTLE_CURLED, thumbIndex: THUMB_INDEX_CURLED,
    });
    for (const [name, r] of Object.entries(result)) {
      assert.ok(r.switches <= 1, `${name}: state changed ${r.switches} times in 3 s (${r.state})`);
      assert.ok(r.pictureSwitches <= 1, `${name}: picture changed ${r.pictureSwitches} times in 3 s`);
    }
    assert.equal(result.open.last, 'P');
    assert.equal(result.fist.last, 'F');
  });
});

test('curling two fingers still picks up, the hold stays steady, reopening still lets go', async t => {
  if (!browser) return t.skip('playwright unavailable');
  await withGame(async page => {
    const r = await page.evaluate(([open, hold]) => {
      const s = window.__steady;
      return { open: s.show(open, 15), close: s.show(hold, 12), held: s.show(hold, 90), reopen: s.show(open, 12), rest: s.show(open, 30) };
    }, [OPEN, THUMB_INDEX_CURLED]);
    assert.equal(r.open.last, 'P');
    assert.equal(r.close.last, 'F', 'two curled fingers enter the hold within 0.4 s: ' + r.close.state);
    assert.equal(r.held.switches, 0, 'the hold does not drop while the hand is still: ' + r.held.state);
    assert.equal(r.held.last, 'F');
    assert.equal(r.reopen.last, 'P', 'reopening lets go within 0.4 s: ' + r.reopen.state);
    assert.equal(r.rest.switches, 0);
  });
});

test('a small close and a small reopen are still enough (no full fist, no full stretch)', async t => {
  if (!browser) return t.skip('playwright unavailable');
  await withGame(async page => {
    const r = await page.evaluate(() => {
      const s = window.__steady;
      const small = [1.55, 1.55, 1.9, 1.9, 1.9];      // thumb + index just under the curl line
      const back = [1.62, 1.62, 1.9, 1.9, 1.9];       // the same two fingers just over the open line
      return {
        open: s.show([1.9, 1.9, 1.9, 1.9, 1.9], 15),
        close: s.show(small, 12), held: s.show(small, 60),
        reopen: s.show(back, 12), rest: s.show(back, 60),
        closeAgain: s.show(small, 12), heldAgain: s.show(small, 60),
      };
    });
    assert.equal(r.close.last, 'F', r.close.state);
    assert.equal(r.held.switches, 0, r.held.state);
    assert.equal(r.reopen.last, 'P', r.reopen.state);
    assert.equal(r.rest.switches, 0, r.rest.state);
    assert.equal(r.closeAgain.last, 'F', 'the same small close works a second time: ' + r.closeAgain.state);
    assert.equal(r.heldAgain.switches, 0);
  });
});

test('one finger reopening lets go even when other fingers stay curled', async t => {
  if (!browser) return t.skip('playwright unavailable');
  await withGame(async page => {
    const r = await page.evaluate(([open, hold]) => {
      const s = window.__steady;
      const oneBack = hold.slice(); oneBack[2] = 1.7;   // only the middle finger reopens
      return { open: s.show(open, 15), close: s.show(hold, 12), held: s.show(hold, 60), reopen: s.show(oneBack, 12), rest: s.show(oneBack, 60) };
    }, [OPEN, THREE_FINGER_HOLD]);
    assert.equal(r.close.last, 'F', r.close.state);
    assert.equal(r.held.switches, 0, r.held.state);
    assert.equal(r.reopen.last, 'P', 'a single reopened finger releases: ' + r.reopen.state);
    assert.equal(r.rest.switches, 0, r.rest.state);
  });
});

test('a hand that rests half closed counts as open, and works from there', async t => {
  if (!browser) return t.skip('playwright unavailable');
  await withGame(async page => {
    const r = await page.evaluate(rest => {
      const s = window.__steady;
      const more = rest.slice(); more[1] = 1.3;        // the index finger curls as well
      return {
        rest: s.show(rest, 60), close: s.show(more, 12), held: s.show(more, 60),
        reopen: s.show(rest, 12), restAgain: s.show(rest, 60), closeAgain: s.show(more, 12),
      };
    }, THUMB_LITTLE_CURLED);
    assert.equal(r.rest.last, 'P', 'the resting shape is shown as an open hand: ' + r.rest.state);
    assert.equal(r.rest.switches, 0);
    assert.equal(r.close.last, 'F', 'curling one more finger picks up: ' + r.close.state);
    assert.equal(r.held.switches, 0);
    assert.equal(r.reopen.last, 'P', 'going back to the resting shape lets go: ' + r.reopen.state);
    assert.equal(r.restAgain.switches, 0);
    assert.equal(r.closeAgain.last, 'F');
  });
});

test('a slow close and a slow reopen (about 3 s each) still work', async t => {
  if (!browser) return t.skip('playwright unavailable');
  await withGame(async page => {
    const r = await page.evaluate(([open, hold]) => {
      const s = window.__steady;
      const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
      const glide = (a, b, frames) => { let st = ''; for (let f = 1; f <= frames; f++) st += s.show(mix(a, b, f / frames), 1).state; return st; };
      const sw = st => { let n = 0; for (let i = 1; i < st.length; i++) if (st[i] !== st[i - 1]) n++; return n; };
      s.show(open, 15);
      const closing = glide(open, hold, 90) + s.show(hold, 30).state;
      const opening = glide(hold, open, 90) + s.show(open, 30).state;
      return { closing, opening, closingSwitches: sw(closing), openingSwitches: sw(opening) };
    }, [OPEN, THUMB_INDEX_CURLED]);
    assert.equal(r.closing.slice(-1), 'F', r.closing);
    assert.equal(r.closingSwitches, 1, 'one clean change while closing: ' + r.closing);
    assert.equal(r.opening.slice(-1), 'P', r.opening);
    assert.equal(r.openingSwitches, 1, 'one clean change while reopening: ' + r.opening);
  });
});

test('a slightly shaky half-closed hand does not keep switching', async t => {
  if (!browser) return t.skip('playwright unavailable');
  await withGame(async page => {
    const r = await page.evaluate(() => {
      const s = window.__steady;
      // 20 s; every finger wobbles by up to ±0.03, the little finger sits right on the open/curl line
      return { nearLine: s.show([1.3, 1.4, 1.7, 1.7, 1.6], 600, 0.03), mixed: s.show([1.2, 1.9, 1.9, 1.8, 1.3], 600, 0.03) };
    });
    assert.ok(r.nearLine.switches <= 2, `changed ${r.nearLine.switches} times in 20 s`);
    assert.ok(r.mixed.switches <= 2, `changed ${r.mixed.switches} times in 20 s`);
  });
});

test('a short camera drop-out does not drop a steady two-finger hold for good', async t => {
  if (!browser) return t.skip('playwright unavailable');
  await withGame(async page => {
    const r = await page.evaluate(([open, hold]) => {
      const s = window.__steady;
      s.show(open, 15);
      const before = s.show(hold, 30);
      s.lose(30);                                   // one second without a hand
      const after = s.show(hold, 45);
      return { before, after };
    }, [OPEN, THUMB_INDEX_CURLED]);
    assert.equal(r.before.last, 'F');
    assert.equal(r.after.last, 'F', 'the same hold is recognised again: ' + r.after.state);
    assert.ok(r.after.switches <= 1, r.after.state);
  });
});

test('with personal calibration a weak squeeze that keeps the fingers fairly straight holds steady', async t => {
  if (!browser) return t.skip('playwright unavailable');
  await withGame(async page => {
    const r = await page.evaluate(() => {
      const s = window.__steady;
      const relaxed = [2.0, 1.9, 1.9, 1.9, 1.85];
      const weak = [1.9, 1.7, 1.7, 1.7, 1.66];        // every finger still counts as "open" by shape
      const scoreOf = ratios => window.__qa.interpretHand(s.hand(ratios)).graspScore;
      const openScore = scoreOf(relaxed), weakScore = scoreOf(weak);
      const gap = weakScore - openScore;
      // same arithmetic as the calibration page
      window.__qa.setGraspCalibration(openScore + gap * 0.45, openScore + gap * 0.20);
      return {
        gap,
        open: s.show(relaxed, 30), close: s.show(weak, 12), held: s.show(weak, 90),
        reopen: s.show(relaxed, 12), rest: s.show(relaxed, 60),
      };
    });
    assert.ok(r.gap > 0.05, 'the weak squeeze moves the score: ' + r.gap);
    assert.equal(r.open.last, 'P');
    assert.equal(r.close.last, 'F', r.close.state);
    assert.equal(r.held.switches, 0, 'the weak hold stays: ' + r.held.state);
    assert.equal(r.reopen.last, 'P', r.reopen.state);
    assert.equal(r.rest.switches, 0);
  });
});

test('thresholds and timings that decide a grasp are untouched', () => {
  const src = html.slice(html.indexOf('\nfunction computeGraspScore(lm, isGraspingPrev){'), html.indexOf('\nfunction computePegPressState('));
  assert.ok(src.includes('const curledCount = graspFingerRatios.filter(value => value <= 1.58).length;'), 'curl line stays 1.58');
  assert.ok(src.includes('const openCount = fingerExtensionRatios.filter(value => value >= 1.62).length;'), 'open line stays 1.62');
  assert.ok(src.includes('const visibleGrasp = curledCount >= 2;'));
  assert.ok(src.includes('const visibleRelease = openCount >= 2;'));
  assert.ok(src.includes('? (!visibleRelease && score >= graspThresholds.personalGraspExit)'));
  assert.ok(src.includes(': (visibleGrasp || score >= graspThresholds.personalGraspEnter);'));
  assert.ok(html.includes('const PUBLIC_LEVEL5_GRASP_CONFIRM_MS = 180;'));
  assert.ok(html.includes('thresholds.personalGraspEnter = openMean + gap * 0.45;'));
  assert.ok(html.includes('thresholds.personalGraspExit = openMean + gap * 0.20;'));
  assert.ok(html.includes('const DROP_DWELL_MS = research.active ? 650 : 220;'));
});

test('the steady-hand rule is limited to Level 5 of this flow and leaves the grip-exerciser task alone', () => {
  const a = html.indexOf('/* level5SteadyHand:start */'), b = html.indexOf('/* level5SteadyHand:end */');
  assert.ok(a > 0 && b > a, 'block markers present');
  const src = html.slice(html.indexOf('\nfunction computeGraspScore(lm, isGraspingPrev){'), html.indexOf('\nfunction computePegPressState('));
  assert.match(src, /if\(steadyHandRuleActive\(\)\)\{/);
  const active = html.slice(html.indexOf('function steadyHandRuleActive(){'), html.indexOf('function steadyHandRuleActive(){') + 200);
  assert.ok(active.includes("!research.active") && active.includes("state.level === '5'") && active.includes('!isLevel6DigiflexTask()'));
  assert.ok(src.indexOf('if(steadyHandRuleActive()){') < src.indexOf('if(isLevel6DigiflexTask()){'), 'the grip-exerciser branch still has the last word');
});

test('single-call hand checks stand on a plainly open hand or a plain fist and leave the game memory alone', () => {
  const probe = html.slice(html.indexOf('    grasp(curls, previous=false, graspType=\'any\', personalThresholds=null){'), html.indexOf('    affectedHand(results, affectedSide, inputMirrored=false){'));
  assert.ok(probe.includes('const priorSteady = steadyGraspMemory;'));
  assert.ok(probe.includes('steadyGraspMemory = priorSteady;'));
  assert.ok(probe.includes('const extension = previous ? 1.2 : 1.9;'));
});

test('a new game and a recalibration start with a clean memory; a brief tracking loss does not', () => {
  const count = html.split('resetSteadyGraspMemory();').length - 1;
  assert.equal(count, 2, 'cleared in exactly two places');
  const lost = html.slice(html.indexOf('    // 真正失去偵測'), html.indexOf('    // 真正失去偵測') + 1600);
  assert.ok(lost.includes('isGrasping = false;') && !lost.includes('resetSteadyGraspMemory'));
});

test('v151 block is still shipped in the current build (markers move with each release)', () => {
  const sw = readFileSync(path.join(root, 'service-worker.js'), 'utf8');
  const manifest = readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');
  assert.match(sw, /^const CACHE_VERSION = "fthue-rehab-v152-20261204-laundry5-story-flowers";/);
  assert.match(html, /const LEVEL_APP_BUILD = "v152-20261204-laundry5-story-flowers";/);
  assert.match(manifest, /"start_url": "\.\/index\.html\?build=v152-20261204-laundry5-story-flowers"/);
  assert.match(html, /perf v152 {2}/);
});
