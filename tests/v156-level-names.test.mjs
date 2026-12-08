import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// v156 — the therapist asked for new names for Level 3 and Level 6 on the home page
//   (the two that were sayings about the Buddha): Level 3 「小試牛刀」, Level 6 「登峰造極」.
//   She asked for the others to stay: Level 4 「大鵬展翅」, Level 5 「如來神掌」.
//   The four short lines under the names are unchanged.
//   Only the names change: no game rule, detection or timing is touched.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const localization = readFileSync(path.join(root, 'localization.js'), 'utf8');
const sw = readFileSync(path.join(root, 'service-worker.js'), 'utf8');
const manifest = readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');

const OLD = ['佛光初現', '萬佛朝宗', '旭'+'日初升'];   // v158: Level 3 was renamed again, to 「小試牛刀」, at the therapist's request
const NAMES = [['小試牛刀', 'A First Taste of Skill'], ['大鵬展翅', 'The Great Roc Spreads Its Wings'], ['如來神掌', 'Palm of the Buddha'], ['登峰造極', 'Reaching the Summit']];
const SUBS = ['初現曙光，神功開竅', '舉高膊頭，生龍活虎', '揮灑自如，大開大合', '終極境界，彈指神通'];

test('v156 release markers', () => {
  assert.ok(sw.includes('const CACHE_VERSION = "fthue-rehab-v160-20261208-supermarket-ring-size";'));
  assert.ok(html.includes('const LEVEL_APP_BUILD = "v160-20261208-supermarket-ring-size";'));
  assert.ok(manifest.includes('"start_url": "./index.html?build=v160-20261208-supermarket-ring-size"'));
  assert.ok(html.includes('perf v160'));
});

test('v156 source: Level 3 and Level 6 have the new names in Chinese and in English; Level 4 and Level 5 keep theirs', () => {
  for(const old of OLD){
    assert.ok(!html.includes(old), old + ' is gone from the page');
    assert.ok(!localization.includes(old), old + ' is gone from the translations');
  }
  const headings = [...html.matchAll(/<h3 class="kungfu">([^<]+)<\/h3>/g)].map(m => m[1]);
  assert.deepEqual(headings, NAMES.map(n => n[0]));
  for(const i of [0, 3]) assert.doesNotMatch(headings[i], /佛|如來|菩薩|觀音|羅漢|禪/);
  for(const [zh, en] of NAMES){
    assert.ok(localization.includes("'" + zh + "':'" + en + "'"), zh + ' has its English name');
  }
  const subs = [...html.matchAll(/<p class="lv-kungfu-sub">([^<]+)<\/p>/g)].map(m => m[1]);
  assert.deepEqual(subs, SUBS, 'the short lines under the names are unchanged');
});

let browser;
before(async () => {
  try{ const { chromium } = await import('playwright'); browser = await chromium.launch(); }
  catch(error){ browser = null; console.warn('playwright unavailable; v156 browser tests skipped:', error.message); }
});
after(async () => { if(browser) await browser.close(); });

for(const [name, viewport] of [['phone 390×760', { width: 390, height: 760 }], ['department computer 1413×653', { width: 1413, height: 653 }]]){
  test('browser v156 ' + name + ': the home page shows the new names on one line each, in Chinese and in English', async t => {
    if(!browser) return t.skip('playwright unavailable');
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__qa && typeof window.__qa.startGame === 'function');
    const read = () => page.evaluate(() => [...document.querySelectorAll('.level-card h3.kungfu')].filter(e => e.offsetParent).map(e => {
      const box = e.getBoundingClientRect(), lh = parseFloat(getComputedStyle(e).lineHeight) || box.height;
      return { text: e.textContent.trim(), lines: Math.round(box.height / lh), fits: box.left >= 0 && box.right <= innerWidth + 1 };
    }));
    const zh = await read();
    assert.deepEqual(zh.map(h => h.text), NAMES.map(n => n[0]));
    for(const h of zh){ assert.equal(h.lines, 1, h.text + ' stays on one line'); assert.ok(h.fits, h.text + ' fits the screen'); }
    const body = await page.evaluate(() => document.body.innerText);
    for(const old of OLD) assert.ok(!body.includes(old), old + ' is not on the home page');
    await page.evaluate(() => document.querySelector('#languageMenu [data-language="en"]').click());
    await page.waitForFunction(() => document.querySelector('.level-card h3.kungfu')?.textContent.trim() === 'A First Taste of Skill');
    const en = await read();
    assert.deepEqual(en.map(h => h.text), NAMES.map(n => n[1]));
    for(const h of en) assert.ok(h.fits, h.text + ' fits the screen');
    assert.deepEqual(errors, []);
    await context.close();
  });
}
