import { useEffect, useRef } from 'react'
import { netPose, REDUCED_MS, REVEAL_AT_MS, SWING_MS, TOTAL_MS, type Vec } from '../../systems/netMotion'
import { drawNet, type BugLook } from './drawNet'
import styles from './CatchNet.module.css'

type Props = {
  /** 虫の中心（画面の座標） */
  at: Vec
  look: BugLook
  /** 虫を「はっけん！」へ渡す。引数は、その時の虫の中心 */
  onCaught: (at: Vec) => void
  onDone: () => void
}

/** 虫取り網を振って、虫にかぶせ、すくい上げる */
export function CatchNet({ at, look, onCaught, onDone }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    const width = window.innerWidth
    const height = window.innerHeight
    const scene = { bug: at, size: look.size, width, height }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const revealAt = reduced ? REDUCED_MS : REVEAL_AT_MS
    const total = reduced ? REDUCED_MS : TOTAL_MS
    const ratio = Math.min(2, window.devicePixelRatio || 1)
    if (canvas) {
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
    }

    let frame = 0
    let start: number | null = null
    let caught = false
    const tick = (now: number) => {
      start ??= now
      const ms = now - start
      // 動きを減らす設定では、かぶさった形のまま短く見せる
      const pose = netPose(reduced ? SWING_MS + 260 : Math.min(ms, TOTAL_MS), scene)
      if (!caught && ms >= revealAt) {
        caught = true
        onCaught(pose.bug)
      }
      if (ms >= total) {
        onDone()
        return
      }
      if (ctx) {
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
        ctx.clearRect(0, 0, width, height)
        // 傾いて飛んでいた虫は、すくう間にまっすぐに戻す
        drawNet(ctx, pose, { ...look, tilt: look.tilt * Math.max(0, 1 - ms / revealAt) }, !caught)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  // 1回のつかまえごとに作られ、途中で値は変わらない
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
}
