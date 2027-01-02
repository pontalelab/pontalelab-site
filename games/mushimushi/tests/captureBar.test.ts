import { test } from 'node:test'
import assert from 'node:assert/strict'
import { barSlot, BAR_HEIGHT_RATIO } from '../src/systems/captureBar.ts'

const screens = [[320, 568], [375, 667], [390, 844], [844, 390], [768, 1024], [1280, 800], [1280, 600], [1920, 1080], [2560, 1080]]

test('9匹とも下の枠からはみ出さず、重ならない', () => {
  for (const [w, h] of screens) {
    const s = Array.from({ length: 9 }, (_, i) => barSlot(i, w, h))
    for (const a of s) {
      assert.ok(a.size >= 30, `${w}x${h} ${a.size}`)
      assert.ok(a.left >= 0 && a.left + a.size <= w, `${w}x${h}`)
      assert.ok(a.bottom >= 0 && a.bottom + a.size <= h * BAR_HEIGHT_RATIO, `${w}x${h}`)
      for (const b of s) if (a !== b) assert.ok(Math.abs(a.left - b.left) >= a.size || Math.abs(a.bottom - b.bottom) >= a.size)
    }
  }
})

test('スマホの縦向きは5匹ずつ2段、PCは1段', () => {
  const rows = (w: number, h: number) => new Set(Array.from({ length: 9 }, (_, i) => barSlot(i, w, h).bottom)).size
  assert.equal(rows(390, 844), 2)
  assert.equal(barSlot(0, 390, 844).size, 69)
  assert.equal(rows(1280, 800), 1)
})
