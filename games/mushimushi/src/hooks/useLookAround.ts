import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { lookView } from '../systems/lookView'
import { clampLook, glideTarget, isStill, pullLook } from '../systems/lookAround'
import { GLIDE_MS, HOLD_MS, SPRING_MS } from '../constants/look'

type Point = { x: number; y: number }
type Options = {
  /** ステージが変わったら、最初の位置に戻す */
  stageId: string
  focusX: number
  /** 「はっけん！」などの間は動かせない */
  locked: boolean
  /** ふれた瞬間に呼ぶ。返した関数を、タップと決まったときに呼ぶ */
  aim: (at: Point) => () => void
  onLook: () => void
}
type Press = {
  id: number
  from: Point
  lookFrom: number
  tap: (() => void) | null
  hold: number
  panning: boolean
  trail: { t: number; x: number }[]
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const easeOut = (t: number) => 1 - (1 - t) ** 3

/** 指・マウス・キーボードで見回す。動かさずに離したら（または長く押したら）タップ */
export function useLookAround({ stageId, focusX, locked, aim, onLook }: Options) {
  const screenRef = useRef<HTMLDivElement>(null)
  const pressRef = useRef<Press | null>(null)
  const frameRef = useRef(0)
  const latest = useRef({ locked, aim, onLook })
  const [size, setSize] = useState({ viewW: window.innerWidth, worldW: window.innerWidth })

  useLayoutEffect(() => { latest.current = { locked, aim, onLook } })

  const stopMoving = useCallback(() => cancelAnimationFrame(frameRef.current), [])

  const slideTo = useCallback((to: number, ms: number) => {
    stopMoving()
    if (reducedMotion()) return lookView.moveTo(to)
    const from = lookView.get().x
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / ms))
      lookView.moveTo(from + (to - from) * easeOut(t))
      if (t < 1) frameRef.current = requestAnimationFrame(step)
    }
    frameRef.current = requestAnimationFrame(step)
  }, [stopMoving])

  /** はしを越えていたら、やわらかく戻す */
  const springBack = useCallback(() => {
    const range = lookView.range()
    const { x } = lookView.get()
    const to = range ? clampLook(x, range) : x
    if (to !== x) slideTo(to, SPRING_MS)
    return to !== x
  }, [slideTo])

  // 画面の大きさに合わせる。向きを変えても、見ていた所を保つ
  useLayoutEffect(() => {
    const screen = screenRef.current
    if (!screen) return
    const fit = (focus: number) => {
      lookView.resize(screen.clientWidth, screen.clientHeight, focus)
      const { viewW, worldW } = lookView.get()
      setSize((s) => (s.viewW === viewW && s.worldW === worldW ? s : { viewW, worldW }))
    }
    stopMoving()
    fit(focusX)
    const onResize = () => { stopMoving(); fit(lookView.range() ? lookView.focus() : focusX) }
    window.addEventListener('resize', onResize)
    return () => { window.removeEventListener('resize', onResize); stopMoving() }
  }, [stageId, focusX, stopMoving])

  // 動けなくなったら、すべっている途中でも止める
  useEffect(() => {
    if (!locked) return
    stopMoving()
    springBack()
  }, [locked, stopMoving, springBack])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const way = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      const range = lookView.range()
      if (!way || latest.current.locked || !range) return
      const { x, viewW } = lookView.get()
      slideTo(clampLook(x + way * viewW * 0.5, range), GLIDE_MS)
      latest.current.onLook()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [slideTo])

  const endPress = () => {
    const press = pressRef.current
    if (press) clearTimeout(press.hold)
    pressRef.current = null
    return press
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || pressRef.current) return
    const at = { x: e.clientX, y: e.clientY }
    const tap = latest.current.aim(at)
    // 見回せない画面では、今までどおりすぐに網を振る
    if (!lookView.range()) { tap(); return }
    stopMoving()
    e.currentTarget.setPointerCapture(e.pointerId)
    const press: Press = { id: e.pointerId, from: at, lookFrom: lookView.get().x, tap, hold: 0, panning: false, trail: [] }
    // 端末が遅れているときは、たまっている指の動きを先に受け取ってから決める
    press.hold = window.setTimeout(() => requestAnimationFrame(() => {
      if (pressRef.current !== press) return
      press.tap?.()
      press.tap = null
    }), HOLD_MS)
    pressRef.current = press
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const press = pressRef.current
    if (!press || press.id !== e.pointerId) return
    if (!press.panning) {
      if (isStill(e.clientX - press.from.x, e.clientY - press.from.y)) return
      clearTimeout(press.hold)
      press.tap = null
      press.panning = true
      // 動き始めで景色がとばないように、今の指の位置から数える
      press.from = { x: e.clientX, y: e.clientY }
    }
    if (latest.current.locked) {
      press.from = { x: e.clientX, y: e.clientY }
      press.lookFrom = lookView.get().x
      press.trail = []
      return
    }
    const range = lookView.range()
    if (!range) return
    lookView.moveTo(pullLook(press.lookFrom + press.from.x - e.clientX, range))
    press.trail.push({ t: e.timeStamp, x: e.clientX })
    while (press.trail.length > 2 && e.timeStamp - press.trail[0].t > 90) press.trail.shift()
    if (Math.abs(e.clientX - press.from.x) > 30) latest.current.onLook()
  }

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pressRef.current?.id !== e.pointerId) return
    const press = endPress()!
    if (!press.panning) { press.tap?.(); return }
    const range = lookView.range()
    if (latest.current.locked || springBack() || !range) return
    const first = press.trail[0]
    const last = press.trail[press.trail.length - 1]
    // 止めてから離したときは、すべらせない
    const moving = first && last.t > first.t && e.timeStamp - last.t < 60
    const speed = moving ? (first.x - last.x) / (last.t - first.t) : 0
    const { x, viewW } = lookView.get()
    const to = glideTarget(x, speed, viewW, range)
    // 動きを減らす設定では、すべらせずその場で止める
    if (Math.abs(to - x) > 0.5 && !reducedMotion()) slideTo(to, GLIDE_MS * 3)
  }

  const onPointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pressRef.current?.id !== e.pointerId) return
    endPress()
    springBack()
  }

  /** 背景全体の中の位置（px）が見えるところまで動かす（キーボードで虫を選んだとき） */
  const showAt = useCallback((worldX: number) => {
    const { x, viewW } = lookView.get()
    const range = lookView.range()
    if (!range || (worldX > x + 40 && worldX < x + viewW - 40)) return
    slideTo(clampLook(worldX - viewW / 2, range), GLIDE_MS)
  }, [slideTo])

  return {
    screenRef,
    size,
    showAt,
    press: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
  }
}
