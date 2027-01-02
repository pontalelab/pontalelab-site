import { CATCH_STEPS, CHANCE_AFTER_ESCAPE, FINGER_PX, MIN_CATCH_RADIUS_PX } from '../constants/catch.ts'

/** 判定の半径。bodyRadius は画面での虫本体の半径（px） */
export const catchRadius = (bodyRadius: number) => Math.max(MIN_CATCH_RADIUS_PX, bodyRadius + FINGER_PX)

/** つかまる確率。ratio は、中心からの距離÷判定の半径。判定の外なら null（空振り） */
export function catchChance(ratio: number, escaped: boolean): number | null {
  const step = CATCH_STEPS.find((s) => ratio <= s.within)
  if (!step) return null
  return escaped ? Math.max(step.chance, CHANCE_AFTER_ESCAPE) : step.chance
}

/** タップした所に一番近い虫（判定の広さに対する割合で比べる）。判定の外なら null */
export function nearestTarget<T extends { x: number; y: number; radius: number }>(
  tap: { x: number; y: number },
  targets: T[],
): { target: T; ratio: number } | null {
  let best: { target: T; ratio: number } | null = null
  for (const target of targets) {
    const ratio = Math.hypot(target.x - tap.x, target.y - tap.y) / target.radius
    if (ratio <= 1 && (!best || ratio < best.ratio)) best = { target, ratio }
  }
  return best
}
