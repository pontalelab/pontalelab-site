import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, markFound } from '../../../games/ikimono-kakurenbo/src/game.js';
import { CREATURES } from '../../../games/ikimono-kakurenbo/src/creatures.js';

test('total は 1〜6 に丸める', () => {
  assert.equal(createGame(0).total, 6); assert.equal(createGame(9).total, 6);
  assert.equal(createGame('x').total, 6); assert.equal(createGame(3).total, 3);
});
test('新しいカードで残りが減る', () => {
  const r = markFound(createGame(3), 4);
  assert.deepEqual([r.event, r.remaining, r.cleared, r.state.found], ['new', 2, false, [4]]);
});
test('同じカードは dup で数えない', () => {
  const s = markFound(createGame(3), 4).state;
  const r = markFound(s, 4);
  assert.deepEqual([r.event, r.remaining], ['dup', 2]);
});
test('total に達したらクリア、以降は ignored', () => {
  let s = createGame(2);
  s = markFound(s, 0).state; const r = markFound(s, 5);
  assert.equal(r.cleared, true);
  assert.equal(markFound(r.state, 3).event, 'ignored');
  assert.deepEqual(markFound(r.state, 3).state.found, [0, 5]);
});
test('範囲外のカード番号は ignored', () => {
  assert.equal(markFound(createGame(3), 6).event, 'ignored');
  assert.equal(markFound(createGame(3), -1).event, 'ignored');
});
test('元の state を変更しない', () => {
  const s = createGame(3); markFound(s, 1); assert.deepEqual(s.found, []);
});
test('CREATURES は 11 種、名前と fact はひらがな・カタカナ・記号のみ、id は重複なし', () => {
  assert.equal(CREATURES.length, 11);
  assert.equal(new Set(CREATURES.map(c => c.id)).size, 11);
  for (const b of CREATURES) assert.match(b.name + b.fact, /^[ぁ-んァ-ヶー、。！？「」 　]+$/);
  for (const b of CREATURES) assert.ok(['glb', 'proc'].includes(b.model.type));
});

test('cast: カード 6 まいに ちがう いきものが わりあてられる', () => {
  const g = createGame(3);
  assert.equal(g.cast.length, 6);
  assert.equal(new Set(g.cast).size, 6);
  for (const c of g.cast) assert.ok(Number.isInteger(c) && c >= 0 && c < CREATURES.length);
});
test('cast: 乱数を渡すと決まった わりあてになり、毎回同じとは かぎらない', () => {
  const seq = vals => { let i = 0; return () => vals[i++ % vals.length]; };
  assert.deepEqual(createGame(6, seq([0.1, 0.5, 0.9])).cast, createGame(6, seq([0.1, 0.5, 0.9])).cast);
  const casts = new Set(Array.from({ length: 20 }, () => createGame(6).cast.join(',')));
  assert.ok(casts.size > 1);
});
test('markFound の後も cast は かわらない', () => {
  const g = createGame(3);
  assert.deepEqual(markFound(g, 2).state.cast, g.cast);
});
