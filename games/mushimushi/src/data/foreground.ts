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
  /** sway = 風でしなる草、float = 水に浮いてゆれる葉 */
  move: 'sway' | 'float'
  flip?: boolean
  /** 横に広い画面でだけ出す */
  wideOnly?: boolean
}

export const foreground: Record<string, ForegroundPiece[]> = {
  pond_day: [
    { image: 'pads', x: 46, sink: -1, height: 40, move: 'float' },
    { image: 'pads', x: 72, sink: -34, height: 46, move: 'float', flip: true, wideOnly: true },
    { image: 'reeds_low', x: 77, sink: 14, height: 70, move: 'sway' },
    { image: 'reeds_low', x: 24, sink: 14, height: 84, move: 'sway', flip: true, wideOnly: true },
    { image: 'reeds_tall', x: 5, sink: 20, height: 176, move: 'sway' },
    { image: 'reeds_tall', x: 97, sink: 20, height: 148, move: 'sway', flip: true },
  ],
}
