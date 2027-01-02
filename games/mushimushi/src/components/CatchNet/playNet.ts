/** 画面いっぱいの canvas に、total ミリ秒のあいだ毎コマ描く。返り値で止める */
export function playNet(
  canvas: HTMLCanvasElement | null,
  total: number,
  draw: (ctx: CanvasRenderingContext2D | null, ms: number) => void,
  onDone: () => void,
): () => void {
  const ctx = canvas?.getContext('2d') ?? null
  const width = window.innerWidth
  const height = window.innerHeight
  const ratio = Math.min(2, window.devicePixelRatio || 1)
  if (canvas) {
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
  }
  let frame = 0
  let start: number | null = null
  const tick = (now: number) => {
    start ??= now
    const ms = now - start
    ctx?.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx?.clearRect(0, 0, width, height)
    draw(ctx, ms)
    if (ms >= total) {
      onDone()
      return
    }
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(frame)
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
