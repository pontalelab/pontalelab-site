import { clampLook, lookRange, worldWidth } from './lookAround'

/**
 * 今どこを見ているか。毎コマ変わるので React の state には入れず、動かす物（背景・虫・手前の草）が直接受け取る
 */
type View = { x: number; viewW: number; worldW: number }

let view: View = { x: 0, viewW: 1, worldW: 1 }
const listeners = new Set<(v: View) => void>()

export const lookView = {
  get: () => view,
  /** 見回せる範囲。見回さなくてよい画面では null */
  range: () => lookRange(view.viewW, view.worldW),
  /** 見ている位置（0＝絵の左はし、1＝右はし） */
  focus: () => (view.worldW > view.viewW ? view.x / (view.worldW - view.viewW) : 0.5),
  moveTo(x: number) {
    if (x === view.x) return
    view = { ...view, x }
    listeners.forEach((f) => f(view))
  },
  resize(viewW: number, viewH: number, focus: number) {
    const worldW = worldWidth(viewW, viewH)
    const range = lookRange(viewW, worldW)
    const x = focus * (worldW - viewW)
    view = { viewW, worldW, x: range ? clampLook(x, range) : x }
    listeners.forEach((f) => f(view))
  },
  /** すぐに1回呼び、その後は変わるたびに呼ぶ */
  subscribe(f: (v: View) => void) {
    listeners.add(f)
    f(view)
    return () => { listeners.delete(f) }
  },
}
