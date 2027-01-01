import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pickPosition } from '../src/systems/spawnPosition.ts'

const left = { xMin: 12, xMax: 32, yMin: 94, yMax: 96 }
const right = { xMin: 58, xMax: 86, yMin: 73, yMax: 77 }
const inside = (p: { x: number; y: number }, a: typeof left) =>
  p.x >= a.xMin && p.x <= a.xMax && p.y >= a.yMin && p.y <= a.yMax

test('いつも出る範囲の中に出る', () => {
  for (let i = 0; i < 500; i++) {
    const p = pickPosition([left, right], i % 2 ? [{ x: 20, y: 95 }] : [])
    assert.ok(inside(p, left) || inside(p, right))
  }
})

test('先に虫がいるときは、重ならない所に出る', () => {
  let close = 0
  for (let i = 0; i < 1000; i++) {
    const first = pickPosition([left, right])
    const p = pickPosition([left, right], [first])
    if (Math.abs(p.x - first.x) < 14 && Math.abs(p.y - first.y) < 9) close++
  }
  assert.ok(close < 20, `重なり ${close}/1000`)
})
