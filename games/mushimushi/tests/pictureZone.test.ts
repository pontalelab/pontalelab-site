import { test } from 'node:test'
import assert from 'node:assert/strict'
import { toScreenArea } from '../src/systems/pictureZone.ts'

const trunk = { xMin: 71, xMax: 73, yMin: 57, yMax: 64, inPicture: true }

test('絵の中の範囲は、スマホでもPCでも同じ物の上になる', () => {
  // 絵の横72%（柿の幹）が、画面のどこに見えるか
  const phone = toScreenArea(trunk, 390, 844, 0.66)
  assert.ok(phone.xMin > 80 && phone.xMax < 92, JSON.stringify(phone))
  const pc = toScreenArea(trunk, 1280, 800, 0.66)
  assert.ok(Math.abs((pc.xMin + pc.xMax) / 2 - 72) < 0.5, JSON.stringify(pc))
  assert.ok(phone.yMin < phone.yMax && phone.yMax <= 95)
})

test('画面に対する範囲は、そのまま使う', () => {
  const area = { xMin: 8, xMax: 92, yMin: 74, yMax: 93 }
  assert.deepEqual(toScreenArea(area, 390, 844), area)
})

test('画面の外になる範囲は、はしの内側におさめる', () => {
  const a = toScreenArea({ xMin: 0, xMax: 10, yMin: 90, yMax: 100, inPicture: true }, 390, 844, 0.66)
  assert.ok(a.xMin >= 5 && a.xMax <= 95 && a.yMax <= 95)
})
