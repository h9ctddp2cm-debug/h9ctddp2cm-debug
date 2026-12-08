import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// v155 — the therapist could not find the new play choices on her phone:
//   they were inside the closed "advanced" section, and the Level 5 tiles
//   still carried the old names.
//   1. The play choice card sits at the top of the settings page, in view.
//   2. Level 5 tiles and settings headings read 「點心」 and 「洗衫」.
//   3. The rules page and the result line name the play that was chosen.
//   The starting choice, detection and scoring are unchanged.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const localization = readFileSync(path.join(root, 'localization.js'), 'utf8');
const sw = readFileSync(path.join(root, 'service-worker.js'), 'utf8');
const manifest = readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');

function fnSource(name){
  const start = html.indexOf('\nfunction ' + name + '(');
  assert.ok(start >= 0, 'function ' + name + ' exists');
  let i = html.indexOf('{', html.indexOf(')', start)), depth = 0;
  for(; i < html.length; i++){
    if(html[i] === '{') depth++;
    else if(html[i] === '}'){ depth--; if(depth === 0) break; }
  }
  return html.slice(start + 1, i + 1);
}

test('v155 release markers', () => {
  assert.ok(sw.includes('const CACHE_VERSION = "fthue-rehab-v160-20261208-supermarket-ring-size";'));
  assert.ok(html.includes('const LEVEL_APP_BUILD = "v160-20261208-supermarket-ring-size";'));
  assert.ok(manifest.includes('"start_url": "./index.html?build=v160-20261208-supermarket-ring-size"'));
  assert.ok(html.includes('perf v160'));
});

test('v155 source: both play cards are on the settings page itself, above the advanced section, as plain cards', () => {
  const adv = html.indexOf('<details class="advanced-settings" id="advancedSettings"');
  const side = html.indexOf('<div class="card simple-card" data-accordion="affected-side">');
  for(const id of ['laundry5PlayCard', 'dimsumServeCard']){
    const at = html.indexOf('<div class="card simple-card" id="' + id + '"');
    assert.ok(at > 0, id + ' is a plain card');
    assert.ok(at < side && side < adv, id + ' is above the affected-side card and outside the advanced section');
  }
  // the starting choice is unchanged
  assert.match(html, /\n  dimsumServe: false, \/\/ v153/);
  assert.match(html, /laundry5Story:\s*false/);
});

test('v155 source: Level 5 heading names and chosen-play names; the other flow keeps its own names', () => {
  const shown = fnSource('themeShownTitle');
  assert.match(shown, /state\.level==='5'&&!research\.active/);
  assert.match(shown, /th\.id==='dimsum'\) return '點心';/);
  assert.match(shown, /th\.id==='laundry'\) return '洗衫';/);
  const play = fnSource('themePlayTitle');
  assert.match(play, /state\.level==='5'&&!research\.active/);
  assert.match(play, /state\.dimsumServe===true\?'飲茶':'點心分類'/);
  assert.match(play, /state\.laundry5Story===true\?'晾衫':'衣物分類'/);
  assert.match(play, /return themeShownTitle\(th\);/);
  assert.match(html, /plainRulesHtml\(themePlayTitle\(th\)\)/);
  for(const zh of ['洗衫', '晾衫', '飲茶', '點心分類', '夾點心']) assert.ok(localization.includes("'" + zh + "':"), zh + ' has an English name');
});

let browser;
before(async () => {
  try{ const { chromium } = await import('playwright'); browser = await chromium.launch(); }
  catch(error){ browser = null; console.warn('playwright unavailable; v155 browser tests skipped:', error.message); }
});
after(async () => { if(browser) await browser.close(); });

async function openPage(viewport){
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__qa && typeof window.__qa.startGame === 'function');
  return { context, page, errors };
}

for(const [name, viewport] of [['phone 390×760', { width: 390, height: 760 }], ['department computer 1413×653', { width: 1413, height: 653 }]]){
  test('browser v155 ' + name + ': the play choice is in view without opening the advanced section; names follow the choice', async t => {
    if(!browser) return t.skip('playwright unavailable');
    const { context, page, errors } = await openPage(viewport);
    const r = await page.evaluate(async () => {
      const q = window.__qa, wait = ms => new Promise(res => setTimeout(res, ms));
      const tiles = () => [...document.querySelectorAll('.activity-card h3')].map(e => e.textContent);
      const card = id => {
        const el = document.getElementById(id), box = el.getBoundingClientRect();
        return { shown: !el.hidden && getComputedStyle(el).display !== 'none', inAdvanced: !!el.closest('details'),
          inView: box.top >= 0 && box.bottom <= innerHeight, advancedOpen: document.getElementById('advancedSettings').open,
          buttons: [...el.querySelectorAll('.option-btn')].map(b => b.textContent.trim()),
          selected: el.querySelector('.option-btn.selected').textContent.trim(),
          title: document.getElementById('settingsTitle').textContent };
      };
      const rulesTitle = async () => { q.showRules(); await wait(250); const t = document.getElementById('rulesContent').innerText.split('\n')[0]; q.showScreen('start'); await wait(100); return t; };
      const out = {};
      q.selectLevel('5'); await wait(200); out.tiles5 = tiles();
      q.selectActivity('dimsum'); await wait(200); scrollTo(0, 0); out.dimsum5 = card('dimsumServeCard');
      out.laundryCardOnDimsum = !document.getElementById('laundry5PlayCard').hidden;
      out.rulesSort = await rulesTitle();
      q.selectLevel('5'); q.selectActivity('dimsum'); await wait(200);
      document.querySelector('#dimsumServeCard [data-dimsum-serve="teahouse"]').click(); await wait(100);
      out.rulesTea = await rulesTitle();
      q.selectLevel('5'); q.selectActivity('dimsum'); await wait(150);
      document.querySelector('#dimsumServeCard [data-dimsum-serve="classic"]').click(); await wait(100);
      q.selectActivity('laundry'); await wait(200); scrollTo(0, 0); out.laundry5 = card('laundry5PlayCard');
      out.rulesColour = await rulesTitle();
      q.selectLevel('5'); q.selectActivity('laundry'); await wait(200);
      document.querySelector('#laundry5PlayCard [data-laundry5-play="story"]').click(); await wait(100);
      out.rulesStory = await rulesTitle();
      q.selectLevel('5'); q.selectActivity('laundry'); await wait(150);
      document.querySelector('#laundry5PlayCard [data-laundry5-play="colour"]').click(); await wait(100);
      q.selectActivity('flowers'); await wait(200);
      out.flowers = { dimsum: !document.getElementById('dimsumServeCard').hidden, laundry: !document.getElementById('laundry5PlayCard').hidden, title: document.getElementById('settingsTitle').textContent };
      q.selectLevel('67'); await wait(200); q.selectActivity('chopstick_dimsum'); await wait(200); scrollTo(0, 0); out.dimsum6 = card('dimsumServeCard');
      q.selectLevel('3'); await wait(200); out.tiles3 = tiles();
      q.selectActivity('laundry'); await wait(200);
      out.level3 = { dimsum: !document.getElementById('dimsumServeCard').hidden, laundry: !document.getElementById('laundry5PlayCard').hidden, title: document.getElementById('settingsTitle').textContent };
      return out;
    });
    await context.close();
    assert.deepEqual(errors, []);
    assert.ok(r.tiles5.includes('點心') && r.tiles5.includes('洗衫'), 'Level 5 tiles: ' + r.tiles5.join(' / '));
    assert.ok(!r.tiles5.includes('茶樓飲茶') && !r.tiles5.includes('衣物分類'));
    for(const [c, buttons, selected, title] of [[r.dimsum5, ['飲茶', '點心分類'], '點心分類', '點心'], [r.laundry5, ['晾衫', '衣物分類'], '衣物分類', '洗衫'], [r.dimsum6, ['飲茶', '夾點心'], '夾點心', '筷子點心']]){
      assert.equal(c.shown, true); assert.equal(c.inAdvanced, false); assert.equal(c.inView, true); assert.equal(c.advancedOpen, false);
      assert.deepEqual(c.buttons, buttons); assert.equal(c.selected, selected); assert.equal(c.title, title);
    }
    assert.equal(r.laundryCardOnDimsum, false);
    assert.equal(r.rulesSort, '點心分類'); assert.equal(r.rulesTea, '飲茶');
    assert.equal(r.rulesColour, '衣物分類'); assert.equal(r.rulesStory, '晾衫');
    assert.deepEqual(r.flowers, { dimsum: false, laundry: false, title: '插花' });
    // Level 3/4 is untouched
    assert.ok(r.tiles3.includes('茶樓飲茶') && r.tiles3.includes('洗衫晾衫'));
    assert.deepEqual(r.level3, { dimsum: false, laundry: false, title: '洗衫晾衫' });
  });
}
