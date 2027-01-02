import { useEffect, useRef } from 'react'
import { foreground, type ForegroundPiece } from '../../data/foreground'
import { FRONT_SPEED } from '../../constants/look'
import { lookView } from '../../systems/lookView'
import styles from './Foreground.module.css'

type Placed = { piece: ForegroundPiece; left: number; flip: boolean }
/** 画面の外まで並べる余裕（px） */
const MARGIN = 120
/** 同じ草をこれより近くに並べない（px） */
const OVERLAP_PX = 90

/** 画面1つぶんの並びを、見回せる広さいっぱいにくり返す。1つおきに左右を逆にして、同じ並びに見えないようにする */
function spread(pieces: ForegroundPiece[], viewW: number, worldW: number, focusX: number): Placed[] {
  const max = worldW - viewW
  const start = focusX * max * FRONT_SPEED
  const end = max * FRONT_SPEED + viewW
  const out: Placed[] = []
  const first = -Math.ceil(start / viewW)
  const pages = Array.from({ length: Math.ceil((end - start) / viewW) - first }, (_, i) => first + i)
  // 最初に見える並びを優先し、となりの並びと同じ草が重なる所は省く
  for (const page of pages.sort((a, b) => Math.abs(a) - Math.abs(b))) {
    const mirror = page % 2 !== 0
    for (const piece of pieces) {
      const left = start + (page + (mirror ? 100 - piece.x : piece.x) / 100) * viewW
      const near = out.some((o) => o.piece.image === piece.image && o.piece.move !== 'fall' && Math.abs(o.left - left) < OVERLAP_PX)
      if (!near && left > -MARGIN && left < end + MARGIN) out.push({ piece, left, flip: !!piece.flip !== mirror })
    }
  }
  return out
}

/** 虫の手前に重ねる草や葉。見回すと、景色より少し速く動く。タップは通りぬけて、後ろの虫に届く */
export function Foreground({ name, viewW, worldW, focusX = 0.5 }: { name: string; viewW: number; worldW: number; focusX?: number }) {
  const frontRef = useRef<HTMLDivElement>(null)
  const waterRef = useRef<HTMLDivElement>(null)

  useEffect(() => lookView.subscribe(({ x }) => {
    if (frontRef.current) frontRef.current.style.transform = `translate3d(${-x * FRONT_SPEED}px, 0, 0)`
    if (waterRef.current) waterRef.current.style.transform = `translate3d(${-x}px, 0, 0)`
  }), [name])

  const pieces = foreground[name]
  if (!pieces) return null

  const draw = ({ piece: p, left, flip }: Placed, i: number) => (
    <div
      key={i}
      className={`${styles.piece} ${p.wideOnly ? styles.wideOnly : ''}`}
      style={{ left, ...(p.move === 'fall' ? { top: 0 } : { bottom: `calc(25vh - ${p.sink}px)` }), transform: `translateX(-50%) scaleX(${flip ? -1 : 1})` }}
    >
      <img
        className={styles[p.move]}
        src={`${import.meta.env.BASE_URL}bg/layers/${name}/${p.image}.png`}
        style={{ height: p.height, animationDelay: `${i * -1.7}s`, animationDuration: `${(p.move === 'fall' ? 11 : 5.2) + (i % 6) * 0.6}s` }}
        alt=""
        draggable={false}
      />
    </div>
  )
  // 水に浮く葉は、水と同じ速さで動かし、池の上だけに置く
  const onWater = pieces.filter((p) => p.move === 'float')
  const start = focusX * (worldW - viewW)

  return (
    <div className={styles.layer} aria-hidden="true">
      <div ref={waterRef} className={styles.strip}>
        {onWater.map((piece, i) => draw({ piece, left: start + (piece.x / 100) * viewW, flip: !!piece.flip }, i))}
      </div>
      <div ref={frontRef} className={styles.strip}>
        {spread(pieces.filter((p) => p.move !== 'float'), viewW, worldW, focusX).map(draw)}
      </div>
    </div>
  )
}
