import type { ZoneArea } from '../types'
import { coverCrop } from '../components/BackgroundMotion/coverCrop.ts'
import { PICTURE_RATIO } from './lookAround.ts'

/** 画面のうち、下の表示を除いた高さの割合 */
const FIELD_HEIGHT = 0.75
const EDGE = 5

/**
 * 背景の絵に対する範囲を、虫のいる層に対する範囲に直す。
 * 層の幅は絵の幅と同じなので横はそのまま。縦は、絵の上下が切れる分と、下の表示の分を直す
 */
export function toFieldArea(area: ZoneArea, screenW: number, screenH: number): ZoneArea {
  const cropY = coverCrop(screenW, screenH, PICTURE_RATIO, 1)[1]
  const y = (v: number) => {
    const inField = ((v / 100 - 0.5 * (1 - cropY)) / cropY / FIELD_HEIGHT) * 100
    return Math.min(100 - EDGE, Math.max(EDGE, inField))
  }
  return { ...area, yMin: y(area.yMin), yMax: y(area.yMax) }
}
