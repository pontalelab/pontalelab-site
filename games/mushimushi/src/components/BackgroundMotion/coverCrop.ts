/** 画面に見えている絵の割合（background-size: cover と同じ切り取り） */
export function coverCrop(screenW: number, screenH: number, imgW: number, imgH: number): [number, number] {
  const scale = Math.max(screenW / imgW, screenH / imgH)
  return [screenW / (imgW * scale), screenH / (imgH * scale)]
}
