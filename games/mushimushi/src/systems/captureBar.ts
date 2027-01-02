import { CAPTURES_PER_STAGE, STAGES_PER_RUN } from '../constants/run.ts'

/** 下の「つかまえた虫」の高さ（画面に対する割合）。CSS の 25vh と同じ */
export const BAR_HEIGHT_RATIO = 0.25
const SLOTS = CAPTURES_PER_STAGE * STAGES_PER_RUN
const PADDING_PX = 12
const PADDING_Y_PX = 6
const GAP_PX = 5
const MAX_ICON_PX = 120

export type BarSlot = { left: number; /** 画面の下からの距離 */ bottom: number; size: number }

/** 何匹目（0から）の虫を、どこにどの大きさで置くか。2段と1段のうち、絵が大きくなるほうを選ぶ */
export function barSlot(index: number, screenW: number, screenH: number): BarSlot {
  const barHeight = screenH * BAR_HEIGHT_RATIO
  const layouts = [2, 1].map((rows) => {
    const columns = Math.ceil(SLOTS / rows)
    const size = Math.floor(Math.min(
      MAX_ICON_PX,
      (screenW - PADDING_PX * 2 - GAP_PX * (columns - 1)) / columns,
      (barHeight - PADDING_Y_PX * 2 - GAP_PX * (rows - 1)) / rows,
    ))
    return { rows, columns, size }
  })
  const { rows, columns, size } = layouts[1].size > layouts[0].size ? layouts[1] : layouts[0]
  const pitch = size + GAP_PX
  const left = (screenW - (columns * pitch - GAP_PX)) / 2
  const bottom = (barHeight - (rows * pitch - GAP_PX)) / 2
  return {
    left: left + (index % columns) * pitch,
    bottom: bottom + (rows - 1 - Math.floor(index / columns)) * pitch,
    size,
  }
}
