import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clampLook, clipToView, glideTarget, isStill, lookRange, pullLook, worldWidth } from '../src/systems/lookAround.ts'

const worldW = worldWidth(390, 844)
const range = lookRange(390, worldW)!

test('スマホの縦では約3画面ぶん見回せ、PCや横向きでは見回さない', () => {
  assert.equal(worldW, 1266)
  assert.ok(range.max > range.min)
  for (const [w, h] of [[1280, 800], [844, 390], [1920, 1080]]) assert.equal(lookRange(w, worldWidth(w, h)), null)
  assert.ok(lookRange(768, worldWidth(768, 1024)))
})

test('強く引っぱっても、絵のはしより外は見えない', () => {
  for (const x of [-5000, -50, 0, 400, 900, 5000]) {
    const at = pullLook(x, range)
    assert.ok(at >= 0 && at + 390 <= worldW, `${x} → ${at}`)
  }
  assert.equal(pullLook(400, range), 400)
})

test('離すとすべるが、画面1つぶんより先や、はしの外へは行かない', () => {
  assert.equal(glideTarget(400, 0, 390, range), 400)
  assert.equal(glideTarget(200, 0.5, 390, range), 350)
  assert.equal(glideTarget(100, 20, 390, range), 490)
  assert.equal(glideTarget(800, 20, 390, range), range.max)
  assert.equal(clampLook(-3, range), range.min)
})

test('少しのずれはタップのまま', () => {
  assert.ok(isStill(6, -6))
  assert.ok(!isStill(11, 0) && !isStill(0, 11))
})

test('見えている所の範囲だけを残す', () => {
  const areas = [{ xMin: 4, xMax: 20, yMin: 1, yMax: 2 }, { xMin: 30, xMax: 60, yMin: 1, yMax: 2 }, { xMin: 80, xMax: 90, yMin: 1, yMax: 2 }]
  assert.deepEqual(clipToView(areas, 35, 65), [{ xMin: 35, xMax: 60, yMin: 1, yMax: 2 }])
  assert.deepEqual(clipToView(areas, 61, 79), [])
})
