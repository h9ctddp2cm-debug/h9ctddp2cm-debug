import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// v168 — the therapist (10 December, 11:34 pm), two things about the Level 6 mahjong game:
//   1. 「麻雀唔好有一個死局」: a round must never get stuck. Before, in round 6 (東東東 南南南 西西西)
//      taking 北北北 left two tiles to go while the only group still on the table had three,
//      so nothing could be taken any more.
//   2. 「麻雀啲牌選項遮住咗原本已經有嘅牌」: on the department computer (1413×653) the row of
//      groups to choose from was drawn over the second row of the tiles already in the hand.
// Now (public game only): after every pick the game checks that a winning group is still on
// the table. A group that can no longer lead to a win is dimmed and cannot be taken; if none is
// left, the spare group written for that round takes the dimmed place. The groups are always
// laid out below the hand.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');

function between(startText, endText){
  const a = html.indexOf(startText);
  assert.ok(a >= 0, startText);
  const b = html.indexOf(endText, a);
  assert.ok(b > a, endText);
  return html.slice(a, b);
}
function functionSource(name){
  const start = html.indexOf('\nfunction ' + name + '(');
  assert.ok(start >= 0, 'function ' + name + ' exists');
  const end = html.indexOf('\n}\n', start);
  return html.slice(start + 1, end + 2);
}

// The real mahjong rules and round list, with the screen parts replaced by empty stand-ins.
function game(publicGame = true){
  const sandbox = { Math, Object, Array, wins: [], publicGame };
  vm.createContext(sandbox);
  vm.runInContext(
    between('const MJ_WINDS = ', '\nconst mj = {')
    + between('\nconst mj = {', '\n/* 決定性偽隨機')
    + 'function isPatientVisualCueMode(){ return publicGame; }\n'
    + 'const picker = { reset(){} };\n'
    + 'function mjPanel(){} function stepSay(){} function plainSay(a){ return a; }\n'
    + 'function playCorrectSound(){} function playWrongSound(){} function triggerFeedback(){}\n'
    + 'function mjWinRound(res){ wins.push(res); }\n'
    + ['mjRand', 'mjStartRound', 'mjNeed', 'mjCanFinish', 'mjGroupUsable', 'mjKeepWinnable', 'mjUndo', 'mjPick']
      .map(functionSource).join('\n')
    + '\nthis.mj = mj; this.start = mjStartRound; this.pick = mjPick; this.rounds = MJ_ROUNDS; this.undo = mjUndo;', sandbox);
  return sandbox;
}
const sig = g => g.tiles.join('');
// (arrays made inside the game are copied into ordinary arrays before comparing)
const openGroups = g => Array.from(g.mj.groups).filter(x => !x.gone);
const allGroups = g => Array.from(g.mj.groups);

// Replay one order of picks (by the tiles of the group) from the start of a round.
function replay(roundIdx, picks, publicGame = true){
  const g = game(publicGame);
  g.start(roundIdx);
  for(const s of picks){
    const grp = openGroups(g).find(x => sig(x) === s);
    assert.ok(grp, 'group ' + s + ' is on the table in round ' + (roundIdx + 1) + ' after ' + picks.join(' > '));
    g.pick(grp.id);
  }
  return g;
}

test('public game: whatever is picked, in every one of the eight rounds, the round can be finished', () => {
  const g0 = game();
  assert.equal(g0.rounds.length, 8);
  let paths = 0;
  for(let r = 0; r < g0.rounds.length; r++){
    const walk = picks => {
      const g = replay(r, picks);
      assert.equal(g.mj.roundNo, 1, 'the round is never started again behind the player\'s back');
      if(g.wins.length){ assert.equal(g.mj.hand.length, 14); paths++; return; }
      const open = openGroups(g);
      assert.ok(open.length >= 1, 'round ' + (r + 1) + ' after ' + picks.join(' > ') + ': something can still be picked');
      for(const grp of open){
        const before = g.mj.hand.length;
        const next = replay(r, picks.concat([sig(grp)]));
        assert.ok(next.wins.length === 1 || next.mj.hand.length === before + grp.tiles.length,
          'round ' + (r + 1) + ': picking ' + sig(grp) + ' after ' + picks.join(' > ') + ' is accepted');
        walk(picks.concat([sig(grp)]));
      }
    };
    walk([]);
  }
  assert.ok(paths >= 20, 'every order was played to the end (' + paths + ' orders)');
});

test('round 6: after 北北北 the place of the group that no longer fits gets the spare pair, and the hand wins', () => {
  const start = replay(5, []);
  assert.deepEqual(allGroups(start).map(sig), ['NNN', 'NN', 'p1p2p3'], 'the round starts with the same three groups as before');
  assert.ok(start.mj.groups.every(x => !x.gone), 'nothing is dimmed at the start');
  const g = replay(5, ['NNN']);
  assert.equal(g.mj.hand.length, 12);
  assert.deepEqual(allGroups(g).map(sig), ['NNN', 'NN', 'p5p5'], 'three tiles would not fit: the spare pair takes that place');
  assert.deepEqual(allGroups(g).map(x => x.gone), [true, true, false]);
  g.pick(openGroups(g)[0].id);
  assert.equal(g.wins.length, 1);
  assert.equal(g.mj.hand.length, 14);
  assert.ok(g.wins[0].names.some(n => n.includes('大四喜')), g.wins[0].names.join(' '));
  // the other two ways through round 6 are as before
  assert.equal(replay(5, ['NN', 'p1p2p3']).wins.length, 1);
  assert.equal(replay(5, ['p1p2p3', 'NN']).wins.length, 1);
});

test('a group that can no longer be used is dimmed instead of staying there and doing nothing', () => {
  const g = replay(2, ['EEE']);               // round 3: two tiles to go
  const p123 = g.mj.groups.find(x => sig(x) === 'p1p2p3');
  assert.equal(p123.gone, true);
  assert.equal(p123.out, true, 'dimmed, not marked as used');
  assert.deepEqual(openGroups(g).map(sig), ['p9p9']);
  // drawn dimmed without the 已用 label
  assert.ok(html.includes("if(gone && !g.ref.out){"));
  // taking a step back brings a dimmed group back
  g.undo();
  assert.deepEqual(openGroups(g).map(sig), ['EEE', 'p1p2p3', 'p9p9']);
});

test('the other flow keeps its groups exactly as before', () => {
  const g = game(false);
  g.start(5);
  assert.equal(g.mj.groups.length, 4);
  g.pick(g.mj.groups.find(x => sig(x) === 'NNN').id);
  assert.ok(g.mj.groups.every(x => !x.out));
  assert.deepEqual(allGroups(g).map(sig).sort(), ['NN', 'NNN', 'p1p2p3', 'p5p5']);
  assert.ok(functionSource('mjKeepWinnable').includes('if(!isPatientVisualCueMode() || !mj.def || mj.hand.length >= 14) return;'));
});

// ---------- layout: the groups never cover the hand ----------
function layout(cw, ch, opts = {}){
  const sandbox = { Math, gameCanvas: { width: cw, height: ch },
    mj: { groups: (opts.groups || [3, 3, 3]).map((n, i) => ({ id: 'g' + i, tiles: Array(n).fill('E'), gone: false })) },
    pub: opts.pub !== false, vertical: !!opts.vertical };
  vm.createContext(sandbox);
  vm.runInContext(
    'const MJ_ATLAS = { cw:132, ch:176, cols:9 };\n'
    + html.match(/const MJ_GROUP_GAP = [^\n]*\n/)[0]
    + 'function isPatientVisualCueMode(){ return pub; } function isPublicLevel5VerticalFlow(){ return vertical; }\n'
    + 'function isLevel4Tabletop(){ return false; } function affectedSideSign(){ return 1; }\n'
    + functionSource('mjLayout') + '\nthis.run = mjLayout;', sandbox);
  const L = sandbox.run();
  const handBottom = L.handTop + (L.handRows - 1) * (L.th + 8) + L.th / 2;
  return { L, handBottom, top: Math.min(...L.groups.map(g => g.y - g.h / 2)), bottom: Math.max(...L.groups.map(g => g.y + g.h / 2)) };
}

test('public game: the groups sit below the hand and inside the screen on every screen size', () => {
  for(const [cw, ch] of [[1413, 653], [1366, 600], [1180, 820], [1024, 768], [820, 1180], [768, 1024], [1600, 900], [844, 390], [390, 844], [360, 640]]){
    for(const groups of [[3, 3, 3], [2, 2], [3, 3, 2]]){
      const r = layout(cw, ch, { groups });
      assert.ok(r.top >= r.handBottom + 13.9, cw + '×' + ch + ': groups start below the hand (' + r.top.toFixed(0) + ' vs ' + r.handBottom.toFixed(0) + ')');
      assert.ok(r.bottom <= ch - 11.9, cw + '×' + ch + ': groups stay on the screen');
      assert.equal(r.L.fitGroups, true);
    }
  }
});

test('department computer: same tile size as before, the groups only moved down; tall screens did not change', () => {
  const hp = layout(1413, 653);
  assert.equal(hp.L.tileW, 112);
  assert.ok(Math.abs(hp.L.groups[0].h - 653 * 0.22) < 1e-6, 'the group boxes keep their size');
  assert.ok(Math.abs(hp.top - (hp.handBottom + 14)) < 1e-6);
  assert.ok(hp.L.groups[0].y > 653 * 0.67, 'lower than before (before: 67% of the height, over the hand)');
  const tall = layout(820, 1180);
  assert.ok(Math.abs(tall.L.groups[0].y - 1180 * 0.67) < 1e-6, 'tablet upright: exactly where it was');
  assert.equal(tall.L.groups[0].h, 190);
});

test('the other layouts are not touched by the new rule', () => {
  const other = layout(1413, 653, { pub: false });
  assert.equal(other.L.fitGroups, false);
  assert.ok(Math.abs(other.L.groups[0].y - Math.min(653 * 0.77, 653 - 12 - other.L.groups[0].h / 2)) < 1e-6);
  const l5 = layout(1413, 653, { vertical: true });
  assert.equal(l5.L.fitGroups, false);
  // a shortened group box draws smaller tiles, only in the fitted layout
  assert.ok(html.includes('if(L.fitGroups) tw = Math.min(tw, (g.h - 16) * MJ_ATLAS.cw / MJ_ATLAS.ch);'));
});
