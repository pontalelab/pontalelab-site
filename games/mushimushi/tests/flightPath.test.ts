import { test } from 'node:test'
import assert from 'node:assert/strict'
import { planFlight, type Side } from '../src/systems/flightPath.ts'

const sky = { width: 390, height: 633, yMin: 0.08, yMax: 0.8 }
const many = (area = sky) => {
  let last: Side | null = null
  return Array.from({ length: 400 }, () => {
    const f = planFlight(area, last)
    const before = last
    last = f.from
    return { ...f, before }
  })
}

test('画面の外から入り、入った所とは別の側へ出ていく', () => {
  const outside = (p: { x: number; y: number }) => p.x < -40 || p.x > 430 || p.y < -40
  for (const f of many()) {
    assert.ok(outside(f.frames[0]) && outside(f.frames[f.frames.length - 1]))
    assert.notEqual(f.from, f.to)
  }
})

test('続けて同じ側からは入らず、左・右・上のどこからも来る', () => {
  const all = many()
  for (const f of all) assert.notEqual(f.from, f.before)
  for (const side of ['left', 'right', 'top']) assert.ok(all.filter((f) => f.from === side).length > 80)
})

test('空の高い所も低い所も飛び、下の表示には入らない', () => {
  const ys = many().flatMap((f) => f.frames.map((p) => p.y))
  assert.ok(Math.max(...ys) < 633)
  assert.ok(ys.some((y) => y > 0 && y < 120) && ys.some((y) => y > 450))
})

test('消えるまでの12秒より前に飛び終わり、時間は必ず前へ進む', () => {
  for (const f of many()) {
    assert.ok(f.durationMs >= 7500 && f.durationMs <= 11500)
    for (let i = 1; i < f.frames.length; i++) assert.ok(f.frames[i].at >= f.frames[i - 1].at)
  }
})

test('低い所を飛ぶトンボは、上から来ない', () => {
  for (const f of many({ ...sky, yMin: 0.5, yMax: 0.85 })) assert.ok(f.from !== 'top' && f.to !== 'top')
})

test('チョウは、進みながら何度も上下する。トンボより上下の切りかわりが多い', () => {
  const turns = (style: 'glide' | 'flutter') => {
    let n = 0
    for (const f of many({ ...sky, style } as typeof sky)) {
      const d = f.frames.slice(1).map((p, i) => p.y - f.frames[i].y)
      n += d.slice(1).filter((v, i) => v * d[i] < 0).length
    }
    return n / 400
  }
  assert.ok(turns('flutter') > 8 && turns('glide') < 6, `${turns('flutter')} ${turns('glide')}`)
})

test('チョウは、1回の飛行で大きく上り下りしない。高さは毎回変わる', () => {
  const middles = many({ ...sky, style: 'flutter' } as typeof sky).map((f) => {
    const ys = f.frames.map((p) => p.y)
    assert.ok(Math.max(...ys) - Math.min(...ys) < 633 * 0.27, `${Math.max(...ys) - Math.min(...ys)}`)
    return (Math.max(...ys) + Math.min(...ys)) / 2
  })
  assert.ok(Math.min(...middles) < 130 && Math.max(...middles) > 400)
})

test('すばやいチョウは、ふつうのチョウより速く進む。12秒以内に飛び終わる', () => {
  const speed = (fast: boolean) => {
    let sum = 0
    for (const f of many({ ...sky, style: 'flutter', fast } as typeof sky)) {
      assert.ok(f.durationMs <= 11500)
      sum += f.frames.slice(1).reduce((n, p, i) => n + Math.abs(p.x - f.frames[i].x), 0) / f.durationMs
    }
    return sum / 400
  }
  assert.ok(speed(true) > speed(false) * 1.35, `${speed(true)} ${speed(false)}`)
})
