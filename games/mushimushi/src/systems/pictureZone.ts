import type { ZoneArea } from '../types'
import { coverCrop } from '../components/BackgroundMotion/coverCrop.ts'

/** 背景の絵の横÷縦（全部の背景で同じ） */
const PICTURE_RATIO = 1.5
/** 画面のうち、下の表示を除いた高さの割合 */
const FIELD_HEIGHT = 0.75
const EDGE = 5

const clamp = (v: number) => Math.min(100 - EDGE, Math.max(EDGE, v))

/** 背景の絵に対する範囲を、今の画面（下の表示を除く）に対する範囲に直す */
export function toScreenArea(area: ZoneArea, screenW: number, screenH: number, focusX = 0.5): ZoneArea {
  if (!area.inPicture) return area
  const [cropX, cropY] = coverCrop(screenW, screenH, PICTURE_RATIO, 1)
  const x = (v: number) => clamp(((v / 100 - focusX * (1 - cropX)) / cropX) * 100)
  const y = (v: number) => clamp(((v / 100 - 0.5 * (1 - cropY)) / cropY / FIELD_HEIGHT) * 100)
  return { xMin: x(area.xMin), xMax: x(area.xMax), yMin: y(area.yMin), yMax: y(area.yMax) }
}
