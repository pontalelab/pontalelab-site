import { test } from 'node:test'
import assert from 'node:assert/strict'
import { toFieldArea } from '../src/systems/pictureZone.ts'

const trunk = { xMin: 71, xMax: 73, yMin: 57, yMax: 64 }

test('横は絵のまま、縦は下の表示を除いた高さの割合になる', () => {
  // スマホは絵の高さ全部が見える。下の表示（25%）を除くと 57% → 76%
  const phone = toFieldArea(trunk, 390, 844)
  assert.equal(phone.xMin, 71)
  assert.ok(Math.abs(phone.yMin - 76) < 0.1, JSON.stringify(phone))
  // PCの横長の画面では、絵の上下が切れる
  const pc = toFieldArea(trunk, 1280, 720)
  assert.equal(pc.xMax, 73)
  assert.ok(pc.yMin > 76 && pc.yMin < pc.yMax && pc.yMax <= 95, JSON.stringify(pc))
})

test('下の表示や画面の外には出さない', () => {
  const a = toFieldArea({ xMin: 0, xMax: 10, yMin: 0, yMax: 100 }, 1920, 800)
  assert.ok(a.yMin >= 5 && a.yMax <= 95)
})
