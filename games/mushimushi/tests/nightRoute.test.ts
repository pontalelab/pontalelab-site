import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chooseNightStage } from '../src/systems/nightRoute.ts'

const water = { id: 'water', bugIds: ['hotaru', 'korogi'] }
const forest = { id: 'forest', bugIds: ['kabuto', 'kokuwa'] }
const stages = [water, forest]
const LOW = () => 0
const HIGH = () => 0.999

test('見つけていない虫が片方にだけいれば、乱数によらずそこへ行く', () => {
  for (const r of [LOW, HIGH]) {
    assert.equal(chooseNightStage(stages, ['kabuto', 'kokuwa', 'hotaru'], [], r), 'water')
    assert.equal(chooseNightStage(stages, ['hotaru', 'korogi'], [], r), 'forest')
  }
})

test('優先のときは、同じ場所が続いていても優先する', () => {
  assert.equal(chooseNightStage(stages, ['hotaru', 'korogi'], ['forest', 'forest'], LOW), 'forest')
})

test('両方に未発見がいる、またはどちらにもいないときはランダム', () => {
  for (const found of [[], ['hotaru', 'korogi', 'kabuto', 'kokuwa']]) {
    assert.equal(chooseNightStage(stages, found, [], LOW), 'water')
    assert.equal(chooseNightStage(stages, found, [], HIGH), 'forest')
  }
})

test('ランダムのとき、直前2回が同じ場所ならもう片方にする', () => {
  for (const r of [LOW, HIGH]) {
    assert.equal(chooseNightStage(stages, [], ['water', 'water'], r), 'forest')
    assert.equal(chooseNightStage(stages, [], ['forest', 'forest'], r), 'water')
  }
  assert.equal(chooseNightStage(stages, [], ['forest', 'water'], LOW), 'water')
  assert.equal(chooseNightStage(stages, [], ['water'], LOW), 'water')
})

test('全部見つけたあと何度遊んでも、同じ場所は3回続かない', () => {
  const found = [...water.bugIds, ...forest.bugIds]
  const log: string[] = []
  for (let i = 0; i < 2000; i++) log.push(chooseNightStage(stages, found, log.slice(-2), Math.random))
  for (let i = 2; i < log.length; i++) assert.ok(!(log[i] === log[i - 1] && log[i] === log[i - 2]))
  assert.equal(new Set(log).size, 2)
})
