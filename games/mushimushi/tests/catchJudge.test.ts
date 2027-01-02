import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { catchChance, catchRadius, nearestTarget } from '../src/systems/catchJudge.ts'
import { dodgeInAir, dodgeOnGround } from '../src/systems/dodge.ts'
import { planFlight } from '../src/systems/flightPath.ts'
import { HIT_AREAS } from '../src/data/bugs/hitAreas.ts'
import { bugMasters } from '../src/data/bugs/index.ts'

test('中心は必ずつかまり、離れるほどつかまりにくく、外は空振り', () => {
  assert.equal(catchChance(0, false), 1)
  assert.equal(catchChance(0.4, false), 1)
  const list = [0.3, 0.5, 0.7, 0.9].map((r) => catchChance(r, false)!)
  for (let i = 1; i < list.length; i++) assert.ok(list[i] < list[i - 1] && list[i] > 0)
  assert.equal(catchChance(1.01, false), null)
})

test('一度よけた虫は、判定の中なら必ずつかまる', () => {
  for (const r of [0.1, 0.5, 0.99]) assert.equal(catchChance(r, true), 1)
  assert.equal(catchChance(1.2, true), null)
})

test('小さい虫でも判定は44px以上、大きい虫はその分広い', () => {
  assert.equal(catchRadius(10), 44)
  assert.ok(catchRadius(40) > 60)
})

test('重なっているときは、判定の広さに対して一番近い虫を選ぶ', () => {
  const a = { id: 'a', x: 100, y: 100, radius: 44 }
  const b = { id: 'b', x: 140, y: 100, radius: 44 }
  assert.equal(nearestTarget({ x: 110, y: 100 }, [a, b])?.target.id, 'a')
  assert.equal(nearestTarget({ x: 135, y: 100 }, [a, b])?.target.id, 'b')
  assert.equal(nearestTarget({ x: 300, y: 300 }, [a, b]), null)
})

test('すべての虫に、本体の中心と大きさの表がある', () => {
  for (const b of bugMasters) {
    if (!existsSync(new URL(`../public/bugs/${b.id}.png`, import.meta.url))) continue
    const h = HIT_AREAS[b.id]
    assert.ok(h && h.r > 5 && h.r < 40 && Math.hypot(h.x, h.y) < 15, b.id)
  }
})

const box = { xMin: 44, xMax: 346, yMin: 70, yMax: 590 }
test('飛ぶ虫は、画面の中で、はっきり分かるだけよける', () => {
  for (let i = 0; i < 500; i++) {
    const from = { x: 44 + Math.random() * 302, y: 70 + Math.random() * 520 }
    const tap = { x: from.x + Math.random() * 60 - 30, y: from.y + Math.random() * 60 - 30 }
    const to = dodgeInAir(from, tap, box)
    assert.ok(to.x >= 44 && to.x <= 346 && to.y >= 70 && to.y <= 590)
    assert.ok(Math.hypot(to.x - from.x, to.y - from.y) > 55)
    assert.ok(dodgeInAir(from, tap, box, 1).x >= from.x - 0.01)
  }
})

test('とまっている虫は、出てよい所の中へよける', () => {
  const trunk = { xMin: 180, xMax: 200, yMin: 200, yMax: 500 }
  for (let i = 0; i < 200; i++) {
    const from = { x: 190, y: 200 + Math.random() * 300 }
    const to = dodgeOnGround(from, { x: 200, y: from.y + 10 }, [trunk])
    assert.ok(to.x >= 180 && to.x <= 200 && to.y >= 200 && to.y <= 500)
    assert.ok(Math.abs(to.y - from.y) > 50)
  }
})

test('よけた所から飛び直し、画面の外へ出ていく', () => {
  for (const style of ['glide', 'flutter'] as const) {
    for (let i = 0; i < 300; i++) {
      const start = { x: 60 + Math.random() * 270, y: 80 + Math.random() * 400 }
      const f = planFlight({ width: 390, height: 633, yMin: 0.08, yMax: 0.8, style }, null, Math.random, start)
      assert.ok(Math.hypot(f.frames[0].x - start.x, f.frames[0].y - start.y) < 1)
      const end = f.frames[f.frames.length - 1]
      assert.ok(end.x < -40 || end.x > 430 || end.y < -40)
      assert.ok(f.durationMs <= 9500)
    }
  }
})
