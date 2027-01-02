/**
 * つかまえやすさ。虫本体の中心から判定の端までを 1 として、近い順に成功率を決める。
 * 遊んだ結果を見て、ここの数字だけで調整できる
 */
export const CATCH_STEPS: readonly { within: number; chance: number }[] = [
  { within: 0.4, chance: 1 },
  { within: 0.6, chance: 0.85 },
  { within: 0.8, chance: 0.6 },
  { within: 1, chance: 0.3 },
]
/** 一度よけた虫が、次に判定の中をタップされたときの成功率 */
export const CHANCE_AFTER_ESCAPE = 1
/** 判定の半径＝虫の見た目の半径＋指のずれの分。小さい虫でも最低の広さをとる（px） */
export const FINGER_PX = 24
export const MIN_CATCH_RADIUS_PX = 44

/** よける動き：網がとどく少し前に動き出す */
export const DODGE_DELAY_MS = 90
export const DODGE_MS = 430
/** よける距離（px） */
export const DODGE_PX = 88
