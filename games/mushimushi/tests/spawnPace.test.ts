import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkPace, isTimeUp, startPace } from '../src/systems/spawnPace.ts'

/** 250ミリ秒ごとに調べて、虫が出た時刻と場所を集める */
function run(ms: number, screens: number, visible: (now: number, spawned: number) => number, alive = () => 2) {
  let pace = startPace(0)
  const out: { at: number; where: string }[] = []
  for (let now = 0; now <= ms; now += 250) {
    const r = checkPace(pace, now, alive(), visible(now, out.length), screens)
    pace = r.pace
    if (r.spawn) out.push({ at: now, where: r.spawn })
  }
  return out
}

test('最初の1匹は約1秒後に、見えている所へ出る', () => {
  for (const screens of [1, 3.25]) assert.deepEqual(run(2000, screens, () => 0)[0], { at: 1000, where: 'inView' })
})

test('広く見回せるほど、間隔が短い', () => {
  const phone = run(30000, 3.25, () => 1)
  const pc = run(30000, 1, () => 1)
  assert.ok(phone.length >= 10 && phone.length <= 12, String(phone.length))
  assert.equal(pc.length, 4)
})

test('見えている所に虫がいないと、約3秒ごとに見えている所へ出す', () => {
  const list = run(20000, 2, () => 0)
  assert.ok(list.filter((s) => s.where === 'inView').length >= 5)
  for (let i = 1; i < list.length; i++) assert.ok(list[i].at - list[i - 1].at >= 2500)
})

test('6匹で止まる。見えている所が空のときだけ8匹まで', () => {
  assert.equal(run(20000, 3.25, () => 1, () => 6).length, 0)
  assert.ok(run(20000, 3.25, () => 0, () => 6).length > 0)
  assert.equal(run(20000, 3.25, () => 0, () => 8).length, 0)
})

test('20秒で消えるが、見つけたばかりの虫は5秒残る', () => {
  assert.ok(!isTimeUp(19000, 0, null) && isTimeUp(20001, 0, null))
  assert.ok(!isTimeUp(21000, 0, 18000) && isTimeUp(23001, 0, 18000))
})
