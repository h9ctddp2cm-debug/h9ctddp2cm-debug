import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// v165 — kinder wording (therapist's request): the character「患」is gone from the game site,
// so nobody playing sees themselves labelled by it.
//   - 「患者已準備好，繼續訓練」→「繼續訓練」;「患者已準備好，繼續」→「繼續」.
//   - 「患側方向：左患側／右患側」→「訓練：左手／右手」.
//   - 「患手…」→ the plain action, or「訓練手」;「患臂」→「手臂」;「患側」→「訓練側」.
//   - Wording only: what is stored and sent (left / right, the stop reasons) is the same.
//   - The record forms of the other flow are not part of this change.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const loc = readFileSync(path.join(root, 'localization.js'), 'utf8');
const sw = readFileSync(path.join(root, 'service-worker.js'), 'utf8');
const manifest = readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');

// What the public page keeps: everything outside the blocks the public build removes.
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

test('v165 release markers', () => {
  assert.match(sw, /^const CACHE_VERSION = "fthue-rehab-v168-20261210-level6-relax-release";/);
  assert.ok(html.includes('const LEVEL_APP_BUILD = "v168-20261210-level6-relax-release";'));
  assert.match(manifest, /index\.html\?build=v168-20261210-level6-relax-release/);
  assert.match(html, /perf v168 {2}/);
});

test('the game page and the files it loads no longer contain「患」', () => {
  assert.equal(shown.includes('患'), false);
  for(const file of ['shoulder-flexion-controller.js', 'level4-elbow-calibration.js', 'level2-horizontal-abduction-controller.js',
    'level4-three-games-module.js', 'level4-video-freshness.js', 'fthue-adaptive-progression.js', 'offline.html', 'manifest.webmanifest']){
    assert.equal(readFileSync(path.join(root, file), 'utf8').includes('患'), false, file);
  }
});

test('the carry-on buttons just say carry on', () => {
  assert.match(html, /id="btnSessionRestResume"[^>]*>繼續訓練<\/button>/);
  assert.match(html, /id="btnSafetyPauseResume" data-testid="button-safety-pause-resume">繼續<\/button>/);
  assert.equal(shown.includes('已準備好'), false);
});

test('choosing the side:「訓練：」with「左手」and「右手」; what is stored is the same', () => {
  assert.ok(html.includes('<h2><span>訓練：</span><span class="selected-preview" id="preview-affected-side">請選擇</span></h2>'));
  assert.ok(html.includes('<button class="option-btn" data-side="left" data-testid="button-affected-left">左手</button>'));
  assert.ok(html.includes('<button class="option-btn" data-side="right" data-testid="button-affected-right">右手</button>'));
  assert.ok(html.includes("state.affectedSide === 'right' ? '右手' : '左手'"));
  assert.ok(html.includes("'請先選擇左手或右手'"));
  assert.ok(html.includes("'請先在上方選擇左手或右手'"));
});

test('the stop question keeps its five reasons; only the first label is reworded', () => {
  assert.ok(html.includes('<button type="button" data-stop-reason="participant_request" data-testid="button-stop-reason-participant">想停止</button>'));
  for(const reason of ['participant_request', 'pain_or_discomfort', 'fatigue', 'technical', 'other']){
    assert.ok(html.includes('data-stop-reason="' + reason + '"'), reason);
  }
});

test('the stop question shows only the question, the five reasons and the two ways back', () => {
  assert.match(html, /<strong>停止這一節？<\/strong>\s*<div class="stop-confirm-reasons" id="stopReasonRow">/);
  assert.equal(html.includes('停止後會安全結束這一節'), false);
  assert.equal(loc.includes('停止後會安全結束這一節'), false);
  for(const reason of ['participant_request', 'pain_or_discomfort', 'fatigue', 'technical', 'other']){
    assert.ok(html.includes('data-stop-reason="' + reason + '"'), reason);
  }
  assert.ok(html.includes('id="btnStopCancel" data-testid="button-stop-cancel">取消，繼續訓練</button>'));
  assert.ok(html.includes('id="btnStopHome" data-testid="button-stop-home">返回主頁</button>'));
});

test('what the player reads during a game uses plain words', () => {
  for(const text of ["setActionPrompt('隻手入鏡', '')", "'尚未偵測 · 未見到手，請將手放入畫面'", "'攞住咗。移到外邊放牌區停住，就會自動放低。'",
    "hint:'揸住握力器（Digi-Flex），成隻手揸一下再放鬆計一次；每一步揸夠次數就煮到'", "hint.textContent = '手持握力器，整隻手入鏡。",
    '<span class="lv-line">伸出手 → 輕輕合手 → 張開手</span>', '單手主動']){
    assert.ok(shown.includes(text), text);
  }
});

test('English still has a line for each reworded label', () => {
  for(const line of ["'訓練：':'Hand to train:',", "'左手':'Left hand',", "'右手':'Right hand',", "'繼續訓練':'Continue training',",
    "'繼續':'Continue',", "'想停止':'Wants to stop',"]){
    assert.ok(loc.includes(line), line);
  }
  // Every Chinese label in the word list that still has「患」belongs to the record forms of the other flow.
  const left = loc.split('\n').filter(l => /^\s*'[^']*患[^']*'\s*:/.test(l)).map(l => l.trim().split("'")[1]);
  assert.deepEqual(left, ['患者有回應', '患者要求停止']);
  for(const key of left) assert.ok(html.includes(key) && !shown.includes(key), key);
});

test('wording only: nothing else changed', () => {
  for(const keep of ['const PINCH_ENTER', 'const LEVEL6_AUTO_PLACE_MS = 400', 'const LAUNDRY_AUTO_HANG_MS = 400', 'const XMAS_BG_VOL = 0.05, XMAS_BG_DUCK = 0.30',
    'const TEA_SERVE_PICK_K = 1.3', 'const SHOP5_REAL_STAY_MS = 500, SHOP5_REAL_ARRIVE_MS = 200',
    'THEME_MUSIC_VOL = 0.45, THEME_MUSIC_DUCK = 0.35', 'const MAX_HOLD_MS = 30000']){
    assert.ok(html.includes(keep), keep);
  }
  assert.match(html, /numHands:\s*2/);
  assert.match(html, /runningMode:\s*"VIDEO"/);
  assert.ok(html.includes('網頁不識別實體工具，亦不量度握力或捏力'));
});
