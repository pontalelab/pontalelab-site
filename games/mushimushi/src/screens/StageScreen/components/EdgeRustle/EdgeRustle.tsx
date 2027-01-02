import { useEffect, useRef } from 'react'
import { foreground } from '../../../../data/foreground'
import { RUSTLE_EVERY_MS } from '../../../../constants/look'
import styles from './EdgeRustle.module.css'

type Side = 'left' | 'right'

/** 見えていない側に虫がいるとき、そのはしから草が顔を出して、カサッとゆれる。何の虫かは教えない */
export function EdgeRustle({ name, hiddenSides, paused }: { name: string; hiddenSides: () => Side[]; paused: boolean }) {
  const refs = { left: useRef<HTMLImageElement>(null), right: useRef<HTMLImageElement>(null) }
  const latest = useRef({ hiddenSides, paused })
  useEffect(() => { latest.current = { hiddenSides, paused } })

  const { left, right } = refs
  useEffect(() => {
    let last: Side | null = null
    const timer = setInterval(() => {
      if (latest.current.paused) return
      const sides = latest.current.hiddenSides()
      // 両側にいるときは、かわりばんこ
      const side = sides.length > 1 ? sides.find((s) => s !== last) : sides[0]
      if (!side) return
      last = side
      const img = (side === 'left' ? left : right).current
      if (!img) return
      const way = side === 'left' ? 1 : -1
      const pose = (out: number, lean: number) => `translateX(${-way * out}%) rotate(${way * lean}deg) scaleX(${way})`
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        img.animate([{ transform: pose(50, 6), opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1, offset: 0.7 }, { transform: pose(50, 6), opacity: 0 }], { duration: 1600 })
        return
      }
      img.animate([
        { transform: pose(104, 0), opacity: 1, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' },
        { transform: pose(48, 11), offset: 0.2 },
        { transform: pose(54, 1), offset: 0.31 },
        { transform: pose(47, 12), offset: 0.42 },
        { transform: pose(53, 3), offset: 0.53 },
        { transform: pose(48, 9), offset: 0.64, easing: 'ease-in' },
        { transform: pose(104, 0), opacity: 1 },
      ], { duration: 1500 })
    }, RUSTLE_EVERY_MS)
    return () => clearInterval(timer)
  }, [left, right])

  // その場所の、いちばん背の高い草を使う
  const tall = (foreground[name] ?? []).filter((p) => p.move === 'sway').sort((a, b) => b.height - a.height)[0]
  if (!tall) return null
  const src = `${import.meta.env.BASE_URL}bg/layers/${name}/${tall.image}.png`
  return (
    <div className={styles.layer} aria-hidden="true">
      <img ref={left} className={`${styles.grass} ${styles.left}`} src={src} alt="" draggable={false} />
      <img ref={right} className={`${styles.grass} ${styles.right}`} src={src} alt="" draggable={false} />
    </div>
  )
}
