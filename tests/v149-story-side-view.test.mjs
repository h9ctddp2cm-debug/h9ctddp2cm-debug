import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// v149 — therapist request (30 Nov): the two Level 3/4 story scenes ("go to the
// supermarket" and "wash and hang the laundry") place the trolley, card reader,
// fridge, washing machine and wardrobe on the right, so the cue hand opens
// outward for a right affected side. With a left affected side the same layout
// pulls the arm across the body. When the left side is selected the whole scene
// is now drawn left-right reversed, so the cue again opens toward the affected
// side. Words, labelled groceries, the shopping list and the 1–7 step strip are
// never reversed. It is a drawing-only layer: the shoulder controller and every
// detection threshold are untouched, and the right affected side is drawn
// exactly as before.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');

const helperStart = html.indexOf('const storySideFlip = {');
const helperEnd = html.indexOf('function shopItemImg(id){', helperStart);
assert.ok(helperStart > 0 && helperEnd > helperStart, 'side-view helpers are present');
const helperSrc = html.slice(helperStart, helperEnd);

function fakeCtx() {
  const calls = [];
  const ctx = Object.create(FakeProto);
  ctx.calls = calls;
  ctx.textAlign = 'start';
  return ctx;
}
const FakeProto = {
  save() { this.calls.push(['save']); },
  restore() { this.calls.push(['restore']); },
  translate(x, y) { this.calls.push(['translate', x, y]); },
  scale(x, y) { this.calls.push(['scale', x, y]); },
  beginPath() { this.calls.push(['beginPath']); },
  fillText(...args) { this.calls.push(['fillText', this.textAlign, ...args]); },
};

function load({ shoulder = true, sign = -1, theme = 'supermarket', laundryStory = false, xmasTree = false } = {}) {
  const toggles = [];
  const imgs = { apple: { n: 'apple' }, milk: { n: 'milk' }, octopus: { n: 'octopus' }, cart: { n: 'cart' }, hand: { n: 'hand' } };
  const sandbox = {
    state: { theme },
    isShoulderFlexionLevel: () => shoulder,
    affectedSideSign: () => sign,
    isLaundryStoryTheme: () => laundryStory,
    isXmasTreeTheme: () => xmasTree,
    document: { querySelector: () => ({ classList: { toggle: (name, on) => toggles.push([name, on]) } }) },
    CanvasRenderingContext2D: { prototype: FakeProto },
    SHOP_ITEMS: { apple: { img: () => imgs.apple }, milk: { img: () => imgs.milk } },
    imgShopOctopus: imgs.octopus,
  };
  vm.createContext(sandbox);
  vm.runInContext(helperSrc + '\nthis.api={ storySideFlip, storySideFlipWanted, storySideFlipSyncPanel, storySideFlipText, storySideFlipBegin, storySideFlipEnd, storySideUpright, storySideUprightImg };', sandbox);
  return { ...sandbox.api, toggles, imgs };
}

test('only the Level 3/4 story scenes are reversed, and only for the left affected side', () => {
  assert.equal(load({ sign: -1, theme: 'supermarket' }).storySideFlipWanted(), true);
  assert.equal(load({ sign: -1, theme: 'laundry', laundryStory: true }).storySideFlipWanted(), true);
  assert.equal(load({ sign: 1, theme: 'supermarket' }).storySideFlipWanted(), false, 'right side keeps the original picture');
  assert.equal(load({ sign: 1, theme: 'laundry', laundryStory: true }).storySideFlipWanted(), false);
  assert.equal(load({ sign: -1, theme: 'bowlinglane' }).storySideFlipWanted(), false, 'other scenes are not touched');
  assert.equal(load({ sign: -1, theme: 'xmastree', xmasTree: true }).storySideFlipWanted(), true, 'the Level 3/4 Christmas tree follows the affected side too');
  assert.equal(load({ sign: 1, theme: 'xmastree', xmasTree: true }).storySideFlipWanted(), false);
  assert.equal(load({ shoulder: false, sign: -1, theme: 'xmastree' }).storySideFlipWanted(), false, 'the Level 5 tree is not reversed');
  assert.equal(load({ shoulder: false, sign: -1, theme: 'laundry', laundryStory: true }).storySideFlipWanted(), false,
    'the Level 6 clothes-peg story is not reversed');
});

test('right affected side: nothing is added to the drawing', () => {
  const m = load({ sign: 1 });
  const ctx = fakeCtx();
  assert.equal(m.storySideFlipBegin(ctx, 1000), false);
  assert.deepEqual(ctx.calls, []);
  assert.equal(Object.prototype.hasOwnProperty.call(ctx, 'fillText'), false);
  assert.equal(m.storySideFlip.on, false);
  m.storySideFlipEnd(ctx);
  assert.deepEqual(ctx.calls, [], 'ending without a begin does nothing');
  assert.deepEqual(m.toggles, [], 'the angle panel stays where it was');
});

test('left affected side: the scene is reversed about the middle and put back afterwards', () => {
  const m = load({ sign: -1 });
  const ctx = fakeCtx();
  assert.equal(m.storySideFlipBegin(ctx, 1000), true);
  assert.deepEqual(ctx.calls, [['save'], ['translate', 1000, 0], ['scale', -1, 1], ['beginPath']]);
  assert.equal(m.storySideFlip.on, true);
  assert.equal(Object.prototype.hasOwnProperty.call(ctx, 'fillText'), true);
  m.storySideFlipEnd(ctx);
  assert.deepEqual(ctx.calls.at(-1), ['restore']);
  assert.equal(m.storySideFlip.on, false);
  assert.equal(Object.prototype.hasOwnProperty.call(ctx, 'fillText'), false, 'ordinary text drawing is back');
  assert.deepEqual(m.toggles, [['story-side-flip', true]], 'the angle panel moves once, not every frame');
  m.storySideFlipBegin(ctx, 1000); m.storySideFlipEnd(ctx);
  assert.equal(m.toggles.length, 1);
  m.storySideFlipSyncPanel(false);
  assert.deepEqual(m.toggles.at(-1), ['story-side-flip', false]);
});

test('the leftover path is cleared before the reversed scene sets its clip', () => {
  // The scene clips to a full-screen box without starting a new path. Reversed,
  // that box winds the other way, so an old path would punch a hole in the picture.
  assert.match(helperSrc, /ctx\.save\(\); ctx\.translate\(cw,0\); ctx\.scale\(-1,1\);\s*ctx\.beginPath\(\);/);
});

test('words stay readable: text is turned back where it is written', () => {
  const m = load({ sign: -1 });
  const ctx = fakeCtx();
  m.storySideFlipBegin(ctx, 1000);
  ctx.calls.length = 0;
  ctx.textAlign = 'center';
  ctx.fillText('攞架購物車', 300, 80);
  assert.deepEqual(ctx.calls, [['save'], ['translate', 600, 0], ['scale', -1, 1], ['fillText', 'center', '攞架購物車', 300, 80], ['restore']]);
  ctx.calls.length = 0;
  ctx.textAlign = 'left';
  ctx.fillText('蘋果', 120, 40, 200);
  assert.deepEqual(ctx.calls[3], ['fillText', 'right', '蘋果', 120, 40, 200], 'left-aligned words keep their place');
  ctx.calls.length = 0;
  ctx.textAlign = 'right';
  ctx.fillText('✓', 500, 40);
  assert.deepEqual(ctx.calls[3], ['fillText', 'left', '✓', 500, 40]);
  ctx.calls.length = 0;
  ctx.textAlign = 'start';
  ctx.fillText('a', 10, 10);
  assert.equal(ctx.calls[3][1], 'right');
  m.storySideFlipEnd(ctx);
});

test('the shopping list and the 1–7 step strip are drawn the normal way round', () => {
  const m = load({ sign: -1 });
  const ctx = fakeCtx();
  m.storySideFlipBegin(ctx, 1000);
  ctx.calls.length = 0;
  let during = null;
  m.storySideUpright(ctx, () => { during = { on: m.storySideFlip.on, own: Object.prototype.hasOwnProperty.call(ctx, 'fillText') }; });
  assert.deepEqual(during, { on: false, own: false });
  assert.deepEqual(ctx.calls, [['save'], ['translate', 1000, 0], ['scale', -1, 1], ['restore']]);
  assert.equal(m.storySideFlip.on, true, 'the rest of the scene carries on reversed');
  assert.equal(Object.prototype.hasOwnProperty.call(ctx, 'fillText'), true);
  assert.throws(() => m.storySideUpright(ctx, () => { throw new Error('boom'); }));
  assert.equal(m.storySideFlip.on, true, 'state is put back even when drawing fails');
  m.storySideFlipEnd(ctx);

  const listCard = html.slice(html.indexOf('function drawShopListCard(ctx,cw,ch,g,title){'));
  assert.match(listCard.slice(0, 200), /if\(storySideFlip\.on\) return storySideUpright\(ctx,\(\)=>drawShopListCard\(ctx,cw,ch,g,title\)\);/);
  const strip = html.slice(html.indexOf('function drawLaundryStageStrip(ctx,cw,L,stage,box){'));
  assert.match(strip.slice(0, 260), /if\(storySideFlip\.on\) return storySideUpright\(ctx,\(\)=>drawLaundryStageStrip\(ctx,cw,L,stage,box\?\{ x0:cw-box\.x1, x1:cw-box\.x0 \}:null\)\);/);
});

test('labelled groceries and the Octopus card are not reversed; trolley and hand are', () => {
  const m = load({ sign: -1 });
  assert.equal(m.storySideUprightImg(m.imgs.milk), true);
  assert.equal(m.storySideUprightImg(m.imgs.apple), true);
  assert.equal(m.storySideUprightImg(m.imgs.octopus), true);
  assert.equal(m.storySideUprightImg(m.imgs.cart), false);
  assert.equal(m.storySideUprightImg(m.imgs.hand), false);
  const fit = html.slice(html.indexOf('function drawShopImgFit(ctx,img,cx,cy,maxW,maxH,alpha){'), html.indexOf('function drawShopBgCover('));
  assert.match(fit, /if\(storySideFlip\.on&&storySideUprightImg\(img\)\)\{ ctx\.translate\(2\*cx,0\); ctx\.scale\(-1,1\); \}\s*ctx\.drawImage\(img,cx-w\/2,cy-h\/2,w,h\); ctx\.restore\(\);/);
  const sink = html.slice(html.indexOf('function drawShopImgSink('), html.indexOf('function drawShopHomeLabel('));
  assert.match(sink, /if\(storySideFlip\.on&&storySideUprightImg\(img\)\)\{ ctx\.translate\(2\*cx,0\); ctx\.scale\(-1,1\); \}\s*ctx\.drawImage\(img,cx-w\/2,top,w,h\); ctx\.restore\(\);/);
});

test('the reversal wraps only the Level 3/4 scene call and always ends', () => {
  const guide = html.slice(html.indexOf('function drawShoulderFlexionGuide(ctx,cw,ch){'));
  const body = guide.slice(0, guide.indexOf('isYumChaTheme()'));
  const wrap = body.indexOf('if(storySideFlipBegin(ctx,cw)){');
  assert.ok(wrap > 0);
  assert.ok(wrap < body.indexOf("if(state.theme==='supermarket'){ drawSupermarketScene(ctx,cw,ch); return; }"), 'the original calls stay for the right side');
  assert.match(body, /try\{ if\(state\.theme==='supermarket'\) drawSupermarketScene\(ctx,cw,ch\); else if\(isXmasTreeTheme\(\)\) drawXmasScene\(ctx,cw,ch\); else drawLaundryStoryScene\(ctx,cw,ch\); \}\s*finally\{ storySideFlipEnd\(ctx\); \}/);
  assert.equal(html.split('storySideFlipBegin(').length - 1, 2, 'one definition and one call');
  assert.match(html, /storySideFlipSyncPanel\(storySideFlipWanted\(\)\);/, 'the panel side is set when a game starts');
});

test('the angle panel moves to the other top corner so it does not cover the washer or wardrobe', () => {
  assert.match(html, /\.game-stage\.story-side-flip \.level4-calib\{ left:auto; right:62px; \}/);
  assert.match(html, /@media \(orientation:portrait\)\{\s*\.game-stage\.story-side-flip \.level4-calib\{ right:12px; top:154px; \}\s*\}/);
});

test('movement detection does not know about the reversed picture', () => {
  const uses = html.split('storySideFlip').length - 1;
  const inHelpers = helperSrc.split('storySideFlip').length - 1;
  // outside the helpers: two image helpers, the list card, the step strip (1 each),
  // the scene wrap (begin + end), the game-start panel sync (2) and the tree's harbour background (1);
  // v152: the carried laundry story (Level 5 / 6) wraps its own scene the same way for a left affected side (4)
  // v153: the Level 5 supermarket wraps its scene the same way (4)
  assert.equal(uses - inHelpers, 1 + 1 + 1 + 1 + 2 + 2 + 1 + 4 + 4);
  assert.doesNotMatch(helperSrc, /shoulderFlexionState|targetAngle|threshold/i);
});
