import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// v166 — written Chinese outside the game (therapist's request):
// 「除咗遊戲期間的版面之外，其他版面盡量要繁體中文書面語！」
//   - Home page, choose-a-game page, settings page, camera set-up page and the result page
//     now use written Chinese.
//   - What the player reads and hears while a game is running stays in everyday Cantonese,
//     and so does the short spoken rules page shown right before a game.
//   - Wording only: detection numbers, timers, scores, stored values are the same.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const loc = readFileSync(path.join(root, 'localization.js'), 'utf8');
const sw = readFileSync(path.join(root, 'service-worker.js'), 'utf8');
const manifest = readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');

function publicPart(source){
  const out = []; let skip = false;
  for(const line of source.split('\n')){
    if(line.includes('PUBLIC_BUILD_REMOVE_START')) skip = true;
    if(!skip) out.push(line);
    if(line.includes('PUBLIC_BUILD_REMOVE_END')) skip = false;
  }
  return out.join('\n');
}
const shown = publicPart(html);
const SPOKEN = /[嘅咗喺唔冇啲嚟揀睇攞佢哋嗰咁畀俾乜嘢啱揸擺搵靚噉呢]/;

function fnSource(name){
  const start = html.indexOf('\nfunction ' + name + '(');
  assert.ok(start >= 0, name);
  const end = html.indexOf('\n}\n', start);
  return html.slice(start, end + 3);
}
// Text inside quotes only (comments in the source may stay in Cantonese).
function quoted(source){
  const out = [];
  for(const line of source.split('\n')){
    const code = line.replace(/\/\/.*$/, '');
    for(const m of code.matchAll(/'([^']*)'|"([^"]*)"/g)) out.push(m[1] || m[2] || '');
  }
  return out;
}

test('v166 release markers', () => {
  assert.match(sw, /^const CACHE_VERSION = "fthue-rehab-v168-20261210-level6-relax-release";/);
  assert.ok(html.includes('const LEVEL_APP_BUILD = "v168-20261210-level6-relax-release";'));
  assert.match(manifest, /index\.html\?build=v168-20261210-level6-relax-release/);
  assert.match(html, /perf v168 {2}/);
});

test('home page: the Level cards and the picture credits are in written Chinese', () => {
  const from = shown.indexOf('id="screen-level"'), to = shown.indexOf('id="screen-library"');
  assert.ok(from > 0 && to > from);
  const home = shown.slice(from, to).replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, '\n');
  const left = home.split('\n').map(s => s.trim()).filter(s => s && SPOKEN.test(s));
  assert.deepEqual(left, []);
  assert.ok(shown.includes('<span class="lv-line">伸出手 → 輕輕合手 → 張開手</span>'));
  assert.ok(shown.includes('並非真實相片，亦非真人。'));
});

test('choose-a-game cards describe each game in written Chinese', () => {
  const goals = [...shown.matchAll(/\b(?:goal|shoulderGoal|level5Goal|level6Goal):\s*'([^']*)'/g)].map(m => m[1]);
  assert.ok(goals.length >= 20, String(goals.length));
  assert.deepEqual(goals.filter(g => SPOKEN.test(g)), []);
  for(const text of ["goal:'抬高手臂到目標角度，保齡球便會滾上球道，擊倒全部球瓶'", "goal:'握拳拿起飾物，放上聖誕樹，張開手便掛好'",
    "level5Goal:'握拳拿起貨品，放到亮燈位置，張開手放下：買齊、拍卡、回家收好'", "shoulderGoal:'舉手揭開蒸籠，看看這一籠是甚麼點心；與家人剔滿點心紙便結帳'",
    "goal:'將買回來的食物逐一放入雪櫃'"]){
    assert.ok(shown.includes(text), text);
  }
});

test('settings page: notes, choices and reminders are in written Chinese', () => {
  for(const text of ['<small>難度等，一般無須更改</small>', '亮燈兩架', '亮燈四架', '進階：亮燈六格', '煮飯：握力器按壓次數',
    '適合手部較易疲倦時使用', "' 次取放'", '請先選擇左手或右手', '請先在上方選擇左手或右手', '張開放下；只偵測已選的手',
    '八達通及環保袋：可以手持真卡及真袋。這幾個步驟無須握拳，亦無須張開手。',
    "less:'少（13 次）', normal:'中（22 次）', more:'多（35 次）'", '<button class="option-btn" data-font="24">小</button>', '（最少 1 次）']){
    assert.ok(shown.includes(text), text);
  }
  for(const old of ['一般唔使改', '握力器揸幾多下', '請先揀左手定右手', '請先在上方揀左手定右手', '次攞放', '；只偵測已選嗰隻手']){
    assert.equal(shown.includes(old), false, old);
  }
});

test('camera set-up page: every line is in written Chinese', () => {
  for(const text of ["const CALIB_WAIT_TEXT = '鏡頭對準中…';", "'鏡頭重新連接中…'", '請坐在綠框內。框外的人不會被追蹤。',
    "'○ 放鬆握力器（可選）'", "'○ 握緊握力器（可選）'", "hint.textContent = '手持握力器，整隻手入鏡。「偵測」出現剔號便可按「開始遊戲」。",
    '手持筷子入鏡（手背向鏡頭）；見綠點即可按「開始遊戲」。', "'尚未偵測 · 未見到手，請將手放入畫面'",
    "'尚未偵測 · 見到手，但距離與先前不同，請保持距離'"]){
    assert.ok(shown.includes(text), text);
  }
  assert.deepEqual(quoted(fnSource('updateCalibrationCopy')).filter(t => SPOKEN.test(t)), []);
  for(const old of ['鏡頭對緊…', '鏡頭重新連接緊…', '病人坐喺綠框入面']){
    assert.equal(shown.includes(old), false, old);
  }
});

test('result page: the summary sentence of every story game is in written Chinese', () => {
  for(const name of ['shopStorySummaryText', 'xmasSummaryText', 'laundryStorySummaryText', 'dealTableSummaryText',
    'photoCardSummaryText', 'yumChaSummaryText', 'teaServeSummaryText', 'cookRoundSummaryText']){
    assert.deepEqual(quoted(fnSource(name)).filter(t => SPOKEN.test(t)), [], name);
  }
  assert.ok(shown.includes("'去超市買餸：今次完成了 '+shopStory.rounds+' 輪（由進入超市購物到回家收好）'"));
  assert.ok(shown.includes("'飲茶：今次與家人吃了 '+n+' 籠點心，結帳 '+m+' 次。'"));
  assert.ok(shown.includes("'自行掛好'"));
});

test('during a game the words stay in everyday Cantonese, one short command at a time', () => {
  for(const text of ["['揸拳頭，攞起件衫', '擺去着燈嗰度', '打開隻手，放低']", "'慢慢嚟，唔使急'", "setActionPrompt('隻手入鏡', '')",
    "say:'攞起一件衫，放入洗衣機'", "'繼續加油！'", "zones2:'進階一：着燈兩架'"]){
    assert.ok(shown.includes(text), text);
  }
});

test('the word「病人」is not shown anywhere on the game site', () => {
  // Added the same night (therapist: 刪除「病人」). Comments in the source are not part of what is shown.
  const text = shown.replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, '')
    .split('\n').map(line => line.replace(/\/\/.*$/, '')).join('\n');
  assert.equal(text.includes('病人'), false);
  assert.equal(text.includes('患'), false);
  for(const now of ['適合手部較易疲倦時使用', '請坐在綠框內。框外的人不會被追蹤。', '校準後會鎖定訓練手繼續追蹤',
    '只適合認知清醒、明白要使用訓練手，並有治療師在旁監督時使用。', '/* v143 遊戲畫面精簡字眼 */']){
    assert.ok(shown.includes(now), now);
  }
  assert.ok(loc.includes("'請坐在綠框內。框外的人不會被追蹤。':"));
});

test('English still has a line for each reworded sentence', () => {
  for(const key of ['請坐在綠框內。框外的人不會被追蹤。', '鏡頭對準中…', '握拳拿起飾物，放上聖誕樹，張開手便掛好', '將買回來的食物逐一放入雪櫃',
    '洗衫、晾衫、摺衫、放入衣櫃，每舉一次完成一件']){
    assert.ok(loc.includes("'" + key + "':"), key);
  }
  for(const old of ['一般唔使改', '鏡頭對緊…', '病人坐喺綠框入面']){
    assert.equal(loc.includes(old), false, old);
  }
});

test('wording only: the detection numbers are the ones from before', () => {
  for(const text of ['PINCH_ENTER', 'PUBLIC_PEG_ENTER_RATIO = 0.25', 'PUBLIC_PEG_RELEASE_RATIO = 0.35', 'LEVEL6_AUTO_PLACE_MS = 400',
    'LAUNDRY_AUTO_HANG_MS = 400', 'TEA_SERVE_PICK_K = 1.3', 'SHOP5_REAL_STAY_MS = 500', 'numHands:2', 'runningMode:"VIDEO"',
    'PUBLIC_GAME_WORK_INTERVAL_MS = 1000 / 30', 'PUBLIC_CANVAS_MAX_EDGE = 1600']){
    assert.ok(html.replace(/\s*=\s*/g, ' = ').replace(/:\s+/g, ':').includes(text), text);
  }
});
