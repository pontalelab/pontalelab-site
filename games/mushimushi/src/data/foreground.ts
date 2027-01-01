/** 虫の手前に置く草や葉。絵は tools/mushitan-bg/make_layers.py で作る */
export type ForegroundPiece = {
  /** public/bg/layers/<背景名>/ の絵の名前 */
  image: string
  /** 左からの位置（%）。絵のまんなか */
  x: number
  /** 下の表示の上ぎわから、どれだけ下げるか（px）。マイナスは上げる */
  sink: number
  /** 絵の高さ（px） */
  height: number
  /** sway = 風でしなる草、float = 水に浮いてゆれる葉、fall = 上からひらひら落ちる葉（sink は使わない） */
  move: 'sway' | 'float' | 'fall'
  flip?: boolean
  /** 横に広い画面でだけ出す */
  wideOnly?: boolean
}

export const foreground: Record<string, ForegroundPiece[]> = {
  grass_day: [
    { image: 'reeds_low', x: 68, sink: 16, height: 50, move: 'sway' },
    { image: 'reeds_low', x: 32, sink: 16, height: 60, move: 'sway', flip: true, wideOnly: true },
    { image: 'reeds_tall', x: -4, sink: 24, height: 112, move: 'sway' },
    { image: 'reeds_tall', x: 105, sink: 24, height: 128, move: 'sway', flip: true },
  ],
  forest_evening: [
    { image: 'reeds_low', x: 36, sink: 16, height: 58, move: 'sway' },
    { image: 'reeds_low', x: 74, sink: 16, height: 64, move: 'sway', flip: true, wideOnly: true },
    { image: 'reeds_tall', x: -2, sink: 24, height: 132, move: 'sway' },
    { image: 'reeds_tall', x: 100, sink: 24, height: 158, move: 'sway', flip: true },
    { image: 'leaf', x: 34, sink: 0, height: 11, move: 'fall' },
    { image: 'leaf', x: 76, sink: 0, height: 13, move: 'fall', flip: true },
  ],
  rice_evening: [
    { image: 'grass_low', x: 38, sink: 16, height: 48, move: 'sway' },
    { image: 'grass_low', x: 62, sink: 16, height: 46, move: 'sway', flip: true, wideOnly: true },
    { image: 'rice', x: -3, sink: 22, height: 118, move: 'sway' },
    { image: 'rice', x: 101, sink: 22, height: 136, move: 'sway', flip: true },
  ],
  waterside_night: [
    { image: 'reeds_low', x: 62, sink: 14, height: 62, move: 'sway' },
    { image: 'reeds_low', x: 44, sink: 14, height: 58, move: 'sway', flip: true, wideOnly: true },
    { image: 'reeds_tall', x: -1, sink: 20, height: 150, move: 'sway' },
    { image: 'reeds_tall', x: 97, sink: 20, height: 172, move: 'sway', flip: true },
  ],
  night_field: [
    { image: 'reeds_low', x: 62, sink: 16, height: 56, move: 'sway' },
    { image: 'reeds_low', x: 30, sink: 16, height: 62, move: 'sway', flip: true, wideOnly: true },
    { image: 'reeds_tall', x: 0, sink: 24, height: 150, move: 'sway' },
    { image: 'reeds_tall', x: 100, sink: 24, height: 134, move: 'sway', flip: true },
  ],
  pond_day: [
    { image: 'pads', x: 46, sink: -1, height: 40, move: 'float' },
    { image: 'pads', x: 72, sink: -34, height: 46, move: 'float', flip: true, wideOnly: true },
    { image: 'reeds_low', x: 77, sink: 14, height: 70, move: 'sway' },
    { image: 'reeds_low', x: 24, sink: 14, height: 84, move: 'sway', flip: true, wideOnly: true },
    { image: 'reeds_tall', x: 5, sink: 20, height: 176, move: 'sway' },
    { image: 'reeds_tall', x: 97, sink: 20, height: 148, move: 'sway', flip: true },
  ],
}
