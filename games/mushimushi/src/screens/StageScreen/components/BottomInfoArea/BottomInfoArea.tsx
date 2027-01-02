import { useEffect, useState } from 'react'
import { barSlot } from '../../../../systems/captureBar'
import styles from './BottomInfoArea.module.css'

interface Props {
  runCaptures: string[]
}

const screenSize = () => ({ width: window.innerWidth, height: window.innerHeight })

export function BottomInfoArea({ runCaptures }: Props) {
  const base = import.meta.env.BASE_URL
  const [screen, setScreen] = useState(screenSize)

  // 画面の向きや窓の大きさが変わったら、並べ直す
  useEffect(() => {
    const update = () => setScreen(screenSize())
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  return (
    <div className={styles.area}>
      {runCaptures.map((bugId, i) => {
        const { left, bottom, size } = barSlot(i, screen.width, screen.height)
        return (
          <img
            key={i}
            className={styles.icon}
            style={{ left, bottom, width: size, height: size }}
            src={`${base}bugs/${bugId}.png`}
            alt={bugId}
            draggable={false}
          />
        )
      })}
    </div>
  )
}
