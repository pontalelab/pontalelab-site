import { useEffect, useRef } from 'react'
import { netPose, REDUCED_MS, REVEAL_AT_MS, SWING_MS, TOTAL_MS, type Vec } from '../../systems/netMotion'
import { drawNet, type BugLook } from './drawNet'
import { playNet, prefersReducedMotion } from './playNet'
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
    const scene = { bug: at, size: look.size, width: window.innerWidth, height: window.innerHeight }
    const reduced = prefersReducedMotion()
    const revealAt = reduced ? REDUCED_MS : REVEAL_AT_MS
    let caught = false
    return playNet(canvasRef.current, reduced ? REDUCED_MS : TOTAL_MS, (ctx, ms) => {
      // 動きを減らす設定では、かぶさった形のまま短く見せる
      const pose = netPose(reduced ? SWING_MS + 260 : Math.min(ms, TOTAL_MS), scene)
      if (!caught && ms >= revealAt) {
        caught = true
        onCaught(pose.bug)
      }
      // 傾いて飛んでいた虫は、すくう間にまっすぐに戻す
      if (ctx) drawNet(ctx, pose, caught ? null : { ...look, tilt: look.tilt * Math.max(0, 1 - ms / revealAt) })
    }, onDone)
  // 1回のつかまえごとに作られ、途中で値は変わらない
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
}
