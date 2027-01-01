import { test } from 'node:test'
import assert from 'node:assert/strict'
import { coverCrop } from '../src/components/BackgroundMotion/coverCrop.ts'

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ${b}`)

test('縦長の画面では、絵の左右が切れて上下は全部見える', () => {
  const [x, y] = coverCrop(390, 844, 1248, 832)
  near(y, 1)
  near(x, 390 / (1248 * (844 / 832)))
})

test('横長の画面では、絵の上下が切れて左右は全部見える', () => {
  const [x, y] = coverCrop(1280, 600, 1248, 832)
  near(x, 1)
  assert.ok(y < 1)
})
