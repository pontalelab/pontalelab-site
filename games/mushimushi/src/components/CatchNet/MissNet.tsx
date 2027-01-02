import { useEffect, useRef } from 'react'
import { missPose, missTrail, MISS_SIZE, MISS_TOTAL_MS, REDUCED_MS, SWING_MS, swingSide, type Vec } from '../../systems/netMotion'
import { drawNet, drawSwish } from './drawNet'
import { playNet, prefersReducedMotion } from './playNet'
import styles from './CatchNet.module.css'

/** 虫のいない所で網を振る（空振り） */
export function MissNet({ at, onDone }: { at: Vec; onDone: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const scene = { bug: at, size: MISS_SIZE, width: window.innerWidth, height: window.innerHeight }
    const reduced = prefersReducedMotion()
    return playNet(canvasRef.current, reduced ? REDUCED_MS : MISS_TOTAL_MS, (ctx, ms) => {
      if (!ctx) return
      // 動きを減らす設定では、タップした所に網を短く見せる
      const time = reduced ? SWING_MS : Math.min(ms, MISS_TOTAL_MS)
      const pose = missPose(time, scene)
      if (!reduced) drawSwish(ctx, missTrail(time, scene), pose.a, swingSide(at.x, scene.width), pose.alpha)
      drawNet(ctx, pose, null)
    }, onDone)
  // 1回の空振りごとに作られ、途中で値は変わらない
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <canvas ref={canvasRef} className={styles.canvas} data-net="miss" aria-hidden="true" />
}
