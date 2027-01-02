import { useEffect, useRef } from 'react'
import { backgroundMotion } from '../../data/backgroundMotion'
import { startMotion } from './startMotion'
import { lookView } from '../../systems/lookView'
import styles from './BackgroundMotion.module.css'

/** 背景の絵の中の、水や草をゆらす。動かせない端末では何も出さず、止まった絵のまま */
export function BackgroundMotion({ name }: { name: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const settings = backgroundMotion[name]

  useEffect(() => {
    const host = ref.current
    if (!host || !settings) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const base = `${import.meta.env.BASE_URL}bg/`
    const canvas = document.createElement('canvas')
    host.append(canvas)
    const stop = startMotion(canvas, { picture: `${base}${name}.png`, mask: `${base}motion/${name}.png` }, settings, lookView)
    return () => {
      stop()
      canvas.remove()
    }
  }, [name, settings])

  return settings ? <div ref={ref} className={styles.layer} aria-hidden="true" /> : null
}
