import { GLIDE_MS, OVER_PULL_PX, TAP_SLOP_PX } from '../constants/look.ts'
import type { ZoneArea } from '../types'

/** 背景の絵の横÷縦（全部の背景で同じ） */
export const PICTURE_RATIO = 1.5

/** 背景全体の幅（px）。画面を絵でおおう大きさ（background-size: cover と同じ） */
export const worldWidth = (viewW: number, viewH: number) => Math.max(viewW, Math.round(viewH * PICTURE_RATIO))

/** 見回せる範囲（背景全体の中での、画面の左はしの位置） */
export type LookRange = { min: number; max: number }
/** これより狭い範囲しか動かせない画面では、見回しを使わない */
const MIN_RANGE_PX = 20

/** 見回せる範囲。景色がほぼ全部見えている画面では null */
export function lookRange(viewW: number, worldW: number): LookRange | null {
  const range = { min: OVER_PULL_PX, max: worldW - viewW - OVER_PULL_PX }
  return range.max - range.min >= MIN_RANGE_PX ? range : null
}

/** 動かせる範囲に収める */
export const clampLook = (x: number, { min, max }: LookRange) => Math.min(max, Math.max(min, x))

/** はしを越えて引っぱったときは、だんだん重くする */
export function pullLook(x: number, range: LookRange): number {
  const inside = clampLook(x, range)
  const over = x - inside
  return inside + Math.sign(over) * OVER_PULL_PX * (1 - Math.exp(-Math.abs(over) / (OVER_PULL_PX * 2)))
}

/** 指を離したあと、すべって止まる場所。speed は px/ミリ秒。強くはじいても、画面1つぶんより先へは行かない */
export const glideTarget = (x: number, speed: number, viewW: number, range: LookRange) =>
  clampLook(x + Math.min(viewW, Math.max(-viewW, speed * GLIDE_MS)), range)

/** タップのうちか（見回していないか） */
export const isStill = (dx: number, dy: number) => Math.hypot(dx, dy) < TAP_SLOP_PX

/** 範囲のうち、今見えている所だけを残す（xは背景全体の%） */
export function clipToView(areas: ZoneArea[], from: number, to: number): ZoneArea[] {
  return areas
    .map((a) => ({ ...a, xMin: Math.max(a.xMin, from), xMax: Math.min(a.xMax, to) }))
    .filter((a) => a.xMin <= a.xMax)
}
