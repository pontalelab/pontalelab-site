import { foreground } from '../../data/foreground'
import styles from './Foreground.module.css'

/** 虫の手前に重ねる草や葉。タップは通りぬけて、後ろの虫に届く */
export function Foreground({ name }: { name: string }) {
  const pieces = foreground[name]
  if (!pieces) return null
  return (
    <div className={styles.layer} aria-hidden="true">
      {pieces.map((p, i) => (
        <div
          key={i}
          className={`${styles.piece} ${p.wideOnly ? styles.wideOnly : ''}`}
          style={{ left: `${p.x}%`, ...(p.move === 'fall' ? { top: 0 } : { bottom: `calc(25vh - ${p.sink}px)` }), transform: `translateX(-50%) scaleX(${p.flip ? -1 : 1})` }}
        >
          <img
            className={styles[p.move]}
            src={`${import.meta.env.BASE_URL}bg/layers/${name}/${p.image}.png`}
            style={{ height: p.height, animationDelay: `${i * -1.7}s`, animationDuration: `${(p.move === 'fall' ? 11 : 5.2) + i * 0.6}s` }}
            alt=""
            draggable={false}
          />
        </div>
      ))}
    </div>
  )
}
