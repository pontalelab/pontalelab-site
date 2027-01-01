import { test } from 'node:test'
import assert from 'node:assert/strict'
import { netPose, swingSide, SWING_MS, COVER_MS, REVEAL_AT_MS, TOTAL_MS } from '../src/systems/netMotion.ts'

const scene = { bug: { x: 300, y: 400 }, size: 100, width: 390, height: 844 }
const close = (a: number, b: number, d: number) => Math.abs(a - b) <= d

test('網は画面の外から始まり、虫がいる側から振る', () => {
  assert.ok(netPose(0, scene).hoop.y > scene.height)
  assert.equal(swingSide(300, 390), 1)
  assert.equal(swingSide(80, 390), -1)
  assert.ok(netPose(0, { ...scene, bug: { x: 80, y: 400 } }).hoop.x < 80)
})

test('かぶさったとき、虫は輪と袋の中にいる', () => {
  for (const size of [60, 100, 130]) {
    const p = netPose(SWING_MS + COVER_MS * 0.6, { ...scene, size })
    assert.ok(close(p.hoop.x, scene.bug.x, 1))
    assert.ok(p.hoop.y > scene.bug.y && p.hoop.y + p.bag.y < scene.bug.y - size * 0.2)
  }
})

test('場面の変わり目で、網と虫が大きく飛ばない', () => {
  for (const at of [SWING_MS, SWING_MS + COVER_MS]) {
    const a = netPose(at - 0.5, scene)
    const b = netPose(at + 0.5, scene)
    assert.ok(Math.hypot(a.hoop.x - b.hoop.x, a.hoop.y - b.hoop.y) < 4)
    assert.ok(Math.hypot(a.bug.x - b.bug.x, a.bug.y - b.bug.y) < 2)
  }
})

test('「はっけん！」につなぐのは網が消える前で、最後は消えている', () => {
  assert.ok(REVEAL_AT_MS < TOTAL_MS)
  assert.ok(netPose(REVEAL_AT_MS, scene).alpha > 0.5)
  assert.ok(netPose(TOTAL_MS, scene).alpha < 0.01)
})
