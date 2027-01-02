import { DODGE_PX } from '../constants/catch.ts'

type Point = { x: number; y: number }
/** 範囲（px） */
export type Box = { xMin: number; xMax: number; yMin: number; yMax: number }

const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

/** 飛んでいる虫のよけ先。タップした所から遠ざかる向きへ。towards があれば、その左右の向きにだけよける */
export function dodgeInAir(from: Point, tap: Point, box: Box, towards: 1 | -1 | 0 = 0, random: () => number = Math.random): Point {
  const away = gap(from, tap) > 4 ? Math.atan2(from.y - tap.y, from.x - tap.x) : random() * Math.PI * 2
  let best = from
  let bestScore = -Infinity
  for (let i = 0; i < 16; i++) {
    const turn = (i / 16) * Math.PI * 2
    const dx = Math.cos(away + turn) * DODGE_PX
    if (towards && dx * towards < 0) continue
    const p = {
      x: Math.min(box.xMax, Math.max(box.xMin, from.x + dx)),
      y: Math.min(box.yMax, Math.max(box.yMin, from.y + Math.sin(away + turn) * DODGE_PX)),
    }
    // はしで止まって短くなる向きより、まっすぐよけられる向きを選ぶ
    const score = gap(p, from) + Math.cos(turn) * 12
    if (score > bestScore) {
      best = p
      bestScore = score
    }
  }
  return best
}

/** とまっている虫のよけ先。その虫が出てよい所（幹や草の上）の中から、ほどよく離れた所を選ぶ */
export function dodgeOnGround(from: Point, tap: Point, areas: Box[], others: Point[] = [], random: () => number = Math.random): Point {
  let best = from
  let bestScore = -Infinity
  for (let i = 0; i < 60; i++) {
    const area = areas[i % areas.length]
    const p = {
      x: area.xMin + random() * (area.xMax - area.xMin),
      y: area.yMin + random() * (area.yMax - area.yMin),
    }
    const crowd = others.some((o) => gap(o, p) < 55) ? 35 : 0
    // 短すぎると、よけたように見えない。遠すぎるより強くさける
    const extra = gap(p, from) - DODGE_PX
    const score = -(extra < 0 ? -extra * 2.5 : extra) + Math.min(40, gap(p, tap) - gap(from, tap)) * 0.5 - crowd
    if (score > bestScore) {
      best = p
      bestScore = score
    }
  }
  return best
}
