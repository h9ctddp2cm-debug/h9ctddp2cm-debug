import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// v149 — therapist feedback (30 Nov), Level 3/4 story scenes on the office computer (1413×653, shown on a TV):
//   • the shopping trolley stands on the floor and is much bigger (at the shelf, at the start and at the till);
//     the laundry baskets are bigger (the wash basket sits near the middle);
//     the washing machine is as big as the screen allows with the WHOLE machine in view (top to feet);
//   • the cue must read as "lift UP": it starts near the middle, a little to the unaffected side, and leans only
//     slightly toward the affected side, so nobody takes it for a sideways movement;
//   • the Christmas tree (Level 3/4) follows the affected side too, with the same "lift up" path for the held item.
// Picture layout only: nothing here touches movement detection.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');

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
function load({ peg = false, cssW = null } = {}){
  const sandbox = { gameCanvas: { clientWidth: cssW }, isLaundryPegStoryGame: () => peg, isLaundryCarryStoryGame: () => peg,
    laundryStory: { list: [1, 2, 3, 4], anim: { step: null }, stepStartedMs: 0 }, laundryCurrentStep: () => null, nowMs: () => 0, clamp01: v => Math.max(0, Math.min(1, v)) };
  vm.createContext(sandbox);
  vm.runInContext([fnSource('shopGeometry'), fnSource('shopLiftCue'), fnSource('laundryCarryView'), fnSource('laundryOutwardLayout'), fnSource('laundryOutwardApply'), fnSource('laundryStoryGeometry'),
    'this.api={ shopGeometry, shopLiftCue, laundryStoryGeometry };'].join('\n'), sandbox);
  return sandbox.api;
}
const HP = { cw: 1413, ch: 653 }, TV = { cw: 1600, ch: 900 }, PAD = { cw: 820, ch: 1180 }, PHONE = { cw: 844, ch: 390 };
const SIZES = [HP, TV, PAD, PHONE];
const RATIO = 580 / 603;

test('the trolley stands on the floor and is far bigger on the office computer', () => {
  const api = load();
  const g = api.shopGeometry(HP.cw, HP.ch), old = Math.min(HP.cw, HP.ch) * 0.38;
  assert.ok(g.bigCart.w / old >= 1.7, 'the "take a trolley" step is at least 1.7 times as wide and tall (about three times the area)');
  assert.ok(g.cartW / old >= 1.35, 'the trolley beside the shelf is bigger too');
  for(const s of SIZES){
    const G = api.shopGeometry(s.cw, s.ch), label = ' (' + s.cw + 'x' + s.ch + ')';
    for(const [c, name] of [[{ x: G.bigCart.x, y: G.bigCart.y, w: G.bigCart.w }, 'big'], [{ x: G.cartX, y: G.cartY, w: G.cartW }, 'aisle']]){
      const bottom = c.y + c.w * RATIO / 2, top = c.y - c.w * RATIO / 2;
      assert.ok(Math.abs(bottom - s.ch * 0.975) < 0.5, name + ' trolley wheels are on the floor' + label);
      assert.ok(c.x + c.w / 2 <= s.cw + 0.5 && c.x - c.w / 2 >= 0, name + ' trolley is inside the picture' + label);
      if(name === 'big') assert.ok(top >= G.contentTop - 0.5, 'the big trolley stays under the instruction' + label);
    }
    assert.ok(G.cartW >= Math.min(s.cw, s.ch) * (G.portrait ? 0.34 : 0.38) - 0.5, 'never smaller than before' + label);
  }
  assert.match(html, /const bc=g\.bigCart/, 'the "take a trolley" step draws the big trolley');
});

test('wash scene: bigger basket near the middle, bigger washer with its door and button in view', () => {
  const api = load();
  const L = api.laundryStoryGeometry(HP.cw, HP.ch);
  const before = load({ peg: true }).laundryStoryGeometry(HP.cw, HP.ch);
  assert.ok(L.washBasket.w / before.washBasket.w >= 1.5, 'basket about one and a half times or more');
  assert.ok(L.washBasket.w / before.washBasket.w <= 2);
  assert.ok(Math.abs(L.washBasket.x - HP.cw * 0.42) < HP.cw * 0.06, 'basket near the middle of the screen');
  assert.ok(L.washer.w / before.washer.w >= 1.15, 'washer clearly bigger on the office computer');
  for(const s of SIZES){
    const G = api.laundryStoryGeometry(s.cw, s.ch), W = G.washer, label = ' (' + s.cw + 'x' + s.ch + ')';
    assert.ok(W.door.y + W.door.r <= G.floorY + 0.5, 'the whole door is above the floor line' + label);
    assert.ok(W.door.y - W.door.r >= 0 && W.button.y - W.button.r >= 0, 'door and power button are not cut at the top' + label);
    assert.ok(W.x + W.w / 2 <= s.cw + 0.5 && W.x - W.w / 2 >= 0, 'washer inside the picture' + label);
    assert.ok(G.washBasket.x - G.washBasket.w / 2 >= 0 && G.washBasket.x + G.washBasket.w / 2 <= s.cw, 'basket inside the picture' + label);
    assert.ok(Math.abs(G.washBasket.y + G.washBasket.h / 2 - G.floorY) < 0.5, 'basket stands on the floor' + label);
    assert.ok(G.washBasket.mouth.y - G.g.contentTop >= G.washBasket.h * 0.15, 'room is left above the basket for the lift' + label);
    assert.ok(G.washer.w >= load({ peg: true }).laundryStoryGeometry(s.cw, s.ch).washer.w - 0.5, 'never smaller than before' + label);
    assert.ok(W.y + W.h / 2 <= s.ch + 0.5, 'the whole machine is in view, feet included' + label);
    assert.ok(W.y - W.h / 2 >= 0, 'the top of the machine is in view' + label);
    if(G.washStrip){
      assert.ok(G.washStrip.x1 <= W.x - W.w / 2, 'the step strip makes way for the machine' + label);
      assert.ok(G.washStrip.x1 - G.washStrip.x0 >= s.cw * 0.45, 'the step strip keeps a readable width' + label);
    }
  }
  const strip = fnSource('drawLaundryStageStrip');
  assert.match(strip, /box\?\{ x0:cw-box\.x1, x1:cw-box\.x0 \}:null/, 'the strip moves to the other side when the picture is flipped');
  assert.match(html, /drawLaundryStageStrip\(ctx,cw,L,step\.stage,step\.scene==='wash'\?L\.washStrip:null\)/);
});

test('the hanging and folding baskets and the trolley at the till are bigger too', () => {
  const api = load(), old = load({ peg: true });
  const L = api.laundryStoryGeometry(HP.cw, HP.ch), B = old.laundryStoryGeometry(HP.cw, HP.ch);
  assert.ok(L.poleBasket.w / B.poleBasket.w >= 1.3, 'hanging basket clearly bigger on the office computer');
  assert.ok(L.roomBasket.w / B.roomBasket.w >= 1.5, 'folding basket clearly bigger on the office computer');
  for(const s of SIZES){
    const G = api.laundryStoryGeometry(s.cw, s.ch), O = old.laundryStoryGeometry(s.cw, s.ch), label = ' (' + s.cw + 'x' + s.ch + ')';
    for(const [b, o, name] of [[G.poleBasket, O.poleBasket, 'hanging'], [G.roomBasket, O.roomBasket, 'folding']]){
      assert.ok(b.w >= o.w - 0.5, name + ' basket never smaller than before' + label);
      assert.ok(b.x - b.w / 2 >= 0 && b.x + b.w / 2 <= s.cw, name + ' basket inside the picture' + label);
      assert.ok(Math.abs(b.y + b.h / 2 - G.floorY) < 0.5, name + ' basket stands on the floor' + label);
    }
    assert.ok(G.hangH >= O.hangH * 0.85, 'the clothes on the pole stay nearly as big' + label);
    assert.ok(G.roomBasket.x + G.roomBasket.w / 2 <= G.wardrobe.x - G.wardrobe.w / 2 + 0.5, 'folding basket does not cover the wardrobe' + label);
    if(!G.portrait) assert.ok(G.table.x - G.table.w / 2 >= G.roomBasket.x + G.roomBasket.w / 2 - 0.5, 'the folding table stays clear of the basket' + label);
  }
  const shop = fnSource('drawSupermarketScene');
  assert.match(shop, /cartY:g\.cartFloorY-cashW\*g\.cartRatio\*0\.5/, 'the trolley at the till stands on the floor');
  assert.match(shop, /Math\.max\(cashOldW,Math\.min\(g\.cartW,g\.bagX-g\.bagW\*0\.5-cw\*0\.006\)\)/, 'bigger, but never over the shopping bag');
  const g = api.shopGeometry(HP.cw, HP.ch), cashOld = Math.min(HP.cw, HP.ch) * 0.38 * 0.8;
  const cashW = Math.max(cashOld, Math.min(g.cartW, g.bagX - g.bagW * 0.5 - HP.cw * 0.006));
  assert.ok(cashW / cashOld >= 1.5, 'about one and a half times or more on the office computer');
});

test('the Level 6 clothes-peg version keeps its own sizes', () => {
  const api = load({ peg: true });
  for(const s of SIZES){
    const L = api.laundryStoryGeometry(s.cw, s.ch);
    assert.ok(Math.abs(L.washBasket.w - L.roomBasket.w) < 1e-6);
    // v152: the carried versions pick up near the middle and place toward the affected side
    assert.ok(L.washBasket.x < L.washer.door.x && L.roomBasket.x <= L.table.x && L.table.x < L.wardrobe.x);
    assert.ok(L.washBasket.x >= s.cw * 0.28, 'the basket waits near the middle, not at the far edge');
    assert.ok(Math.abs(L.washer.y + L.washer.h / 2 - L.floorY) < 1e-6, 'washer stands on the floor');
  }
  // v152: the Level 5 wash-and-hang version shares the peg version's layout
  assert.match(html, /const bigLook=!isLaundryCarryStoryGame\(\);/);
});

test('the cue reads as lifting up: it starts near the middle and leans only a little', () => {
  const api = load();
  for(const s of SIZES){
    const g = api.shopGeometry(s.cw, s.ch), label = ' (' + s.cw + 'x' + s.ch + ')';
    for(const [tx, ty] of [[s.cw * 0.90, s.ch * 0.30], [s.cw * 0.76, s.ch * 0.80], [s.cw * 0.50, s.ch * 0.20], [s.cw * 0.10, s.ch * 0.50]]){
      const c = api.shopLiftCue(g, tx, ty), rise = c.y0 - c.y1, lean = c.x1 - c.x0;
      assert.ok(Math.abs(c.x0 - s.cw * 0.47) < 0.5, 'starts just on the unaffected side of the middle' + label);
      assert.ok(rise >= Math.min(s.cw, s.ch / 0.86 * 0.86) * 0.39, 'a clear rise' + label);
      assert.ok(lean > 0, 'leans toward the affected side' + label);
      assert.ok(lean <= Math.max(s.cw * 0.04, rise * 0.40) + 1e-6, 'sideways travel is at most four tenths of the rise' + label);
      assert.ok(lean <= s.cw * 0.12 + 1e-6, 'never far to the side' + label);
    }
  }
  const marker = fnSource('drawShopArmMarker');
  assert.match(marker, /shopLiftCue\(g,targetX,targetY\)/, 'the arm marker rises along the cue');
  assert.match(marker, /drawShopLiftArrow\(/);
  const scene = fnSource('drawLaundryStoryScene');
  assert.match(scene, /const liftPath=\(from,to\)=>/);
  assert.match(scene, /liftAlong\(/);
  assert.match(scene, /const along=\(from,to,arc,dy\)=>peg\?/, 'the clothes-peg version keeps its own path');
});

test('Christmas tree (Level 3/4): the held decoration waits under its place and rises mostly straight up', () => {
  const sandbox = { XMAS_HAND_OPEN_SCALE: 1.5 };
  vm.createContext(sandbox);
  vm.runInContext([fnSource('xmasHandSize'), fnSource('xmasHandDrop'), fnSource('xmasLiftPath'), fnSource('xmasLiftFly'),
    'this.api={ xmasHandSize, xmasHandDrop, xmasLiftPath, xmasLiftFly };'].join('\n'), sandbox);
  const api = sandbox.api;
  for(const s of SIZES){
    const m = Math.min(s.cw, s.ch), label = ' (' + s.cw + 'x' + s.ch + ')';
    const X = { g: { cssScale: 1 }, m, baseY: s.ch, topLimit: 104, box: { mouth: { x: s.cw * 0.1, y: s.ch * 0.78 } } };
    const hs = api.xmasHandSize(s.cw, s.ch);
    for(const [act, carry] of [['lights', m * 0.2], ['orn', m * 0.25], ['gift', m * 0.25]]){
      for(const to of [{ x: s.cw * 0.5, y: s.ch * 0.30 }, { x: s.cw * 0.62, y: s.ch * 0.92 }, { x: s.cw * 0.03, y: s.ch * 0.5 }, { x: s.cw * 0.98, y: s.ch * 0.4 }]){
        const L = api.xmasLiftPath(X, s.cw, s.ch, act, carry, to), rise = L.y0 - L.y1, lean = L.x1 - L.x0;
        assert.ok(rise > 0, 'it always goes up, even for a gift that ends on the floor' + label);
        assert.ok(lean > 0 && lean <= Math.max(s.cw * 0.03, rise * 0.40) + 1e-6, 'sideways travel is at most four tenths of the rise' + label);
        assert.ok(lean <= s.cw * 0.12 + 1e-6);
        assert.ok(L.x0 - hs * 0.5 >= 0, 'the hand does not go off the edge' + label);
        assert.ok(L.x0 <= s.cw - hs * 0.5, 'the hand does not go off the other edge' + label);
        assert.ok(L.y0 + api.xmasHandDrop(act, carry, s.cw, s.ch) + hs * 0.5 <= s.ch + 0.5, 'the hand does not go below the picture' + label);
        assert.ok(L.y1 <= to.y + 1e-6, 'it is lifted at least as high as its place' + label);
      }
    }
    // centred target well above: the lift ends exactly on it
    const hi = { x: s.cw * 0.5, y: 120 }, P = api.xmasLiftPath(X, s.cw, s.ch, 'orn', m * 0.25, hi);
    assert.ok(Math.abs(P.x1 - hi.x) < 1e-6 && Math.abs(P.y1 - hi.y) < 1e-6);
    const a = api.xmasLiftFly({ x: 10, y: 20 }, { x: 110, y: 220 }, 0, m), b = api.xmasLiftFly({ x: 10, y: 20 }, { x: 110, y: 220 }, 1, m);
    assert.ok(Math.abs(a.x - 10) < 1e-6 && Math.abs(a.y - 20) < 1e-6 && Math.abs(b.x - 110) < 1e-6 && Math.abs(b.y - 220) < 1e-6, 'then it floats to its place');
  }
  const scene = fnSource('drawXmasScene');
  assert.match(scene, /const to=S\(target\), lift=xmasLiftPath\(X,cw,ch,act,carry,to\);/);
  assert.match(scene, /const p=fly\?xmasLiftFly\(at,to,clamp01\(animP\/0\.3\),X\.m\):at;/);
  assert.equal(scene.includes('drawShopLiftArrow'), false, 'the tree scene stays plain: no dashed line, no circle');
});

test('Christmas tree (Level 3/4) is reversed for the left affected side; the harbour and the words are not', () => {
  assert.match(fnSource('storySideFlipWanted'), /state\.theme==='supermarket'\|\|isLaundryStoryTheme\(\)\|\|isXmasTreeTheme\(\)/);
  assert.match(html, /function isXmasTreeTheme\(\)\{ return isShoulderFlexionLevel\(\)&&/, 'Level 3/4 only; the Level 5 tree is not reversed');
  const guide = fnSource('drawShoulderFlexionGuide');
  assert.match(guide, /else if\(isXmasTreeTheme\(\)\) drawXmasScene\(ctx,cw,ch\); else drawLaundryStoryScene\(ctx,cw,ch\); \}\s*finally\{ storySideFlipEnd\(ctx\); \}/);
  assert.match(guide, /if\(isXmasTreeTheme\(\)\)\{ drawXmasScene\(ctx,cw,ch\); return; \}/, 'the right side keeps the original call');
  const scene = fnSource('drawXmasScene');
  assert.match(scene, /if\(storySideFlip\.on\) storySideUpright\(ctx,\(\)=>drawXmasBackground\(ctx,cw,ch,X\.portrait,\{ z:cam\.z, ox:cw-cam\.ox-cam\.z\*cw, oy:cam\.oy \}\)\);/);
  assert.match(scene, /else drawXmasBackground\(ctx,cw,ch,X\.portrait,cam\);/);
  // the un-reversed background uses the mirrored camera offset: a scene point x maps to cw-(x*z+ox) = (cw-x)*z + (cw-ox-z*cw)
  const z = 2.4, ox = -700, cw = 1413;
  for(const x of [0, 300, 1413]) assert.ok(Math.abs((cw - (x * z + ox)) - ((cw - x) * z + (cw - ox - z * cw))) < 1e-6);
  assert.equal(fnSource('drawXmas5').includes('storySideFlip'), false);
});
