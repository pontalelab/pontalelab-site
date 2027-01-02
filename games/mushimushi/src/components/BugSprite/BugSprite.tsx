import { useState, useEffect, useLayoutEffect, useRef, memo } from 'react'
import type { ActiveBug, Rarity } from '../../types'
import { bugMap } from '../../data/bugs'
import { RARITY_COLOR } from '../../data/rarity'
import { planFlight, type Side } from '../../systems/flightPath'
import { catchRadius } from '../../systems/catchJudge'
import { dodgeInAir, dodgeOnGround } from '../../systems/dodge'
import { bugAreas } from '../../systems/spawnSystem'
import { HIT_AREAS } from '../../data/bugs/hitAreas'
import { stageMap } from '../../data/stages'
import { useGameStore } from '../../stores/gameStore'
import { clipToView } from '../../systems/lookAround'
import { lookView } from '../../systems/lookView'
import { FLYER_LIFE_MS } from '../../constants/look'
import { DODGE_DELAY_MS, DODGE_MS } from '../../constants/catch'
import type { Vec } from '../../systems/netMotion'
import type { BugLook } from '../CatchNet/drawNet'
import styles from './BugSprite.module.css'

const RARITY_OPACITY: Record<Rarity, number> = {
  common: 1.0,
  uncommon: 0.85,
  rare: 0.65,
  epic: 0.45,
  legendary: 0.30,
}

/** 虫の絵の、画面での大きさ（CSS の .sprite と同じ） */
const SPRITE_PX = 72

/** 前に飛んできた虫が入ってきた側。続けて同じ所から出さない */
let lastSide: Side | null = null

/** よけるときに、画面のはしに近づきすぎないようにする余裕（px） */
const EDGE_PX = 44

/** 画面側（StageScreen）から虫を操作する口 */
export type BugHandle = {
  /** 虫本体の中心（画面の座標）と、判定の半径。つかまえられない間は null */
  target: () => (Vec & { radius: number }) | null
  capture: () => void
  /** ヒョンとよけて、よけた先から動きを続ける */
  dodge: (tap: Vec) => void
}

type Props = {
  bug: ActiveBug
  onCapture: (instanceId: string, bugId: string, rect: DOMRect, look: BugLook) => void
  onCaptureComplete: (instanceId: string) => void
  register: (instanceId: string, handle: BugHandle | null) => void
  /** キーボードで選ばれたとき。背景全体の中の位置（px） */
  onFocus: (worldX: number) => void
}

export const BugSprite = memo(function BugSprite({ bug, onCapture, onCaptureComplete, register, onFocus }: Props) {
  const [showParticles, setShowParticles] = useState(false)
  const [facingRight, setFacingRight] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const poseRef = useRef<HTMLDivElement>(null)
  const spawnEndedRef = useRef(false)
  const dodgeRef = useRef<Animation | null>(null)
  const landedRef = useRef(false)
  const flightRef = useRef<{ pause: () => void; restart: (from: Vec) => void } | null>(null)
  const wanderRef = useRef<{ dx: string; dy: string; dur: string; goRight: boolean } | null>(null)

  const master = bugMap.get(bug.bugId)
  const isCapturing = bug.state === 'captured'
  const isDespawning = bug.state === 'despawning'
  const isWander = master?.movement === 'wander' && bug.state === 'idle'

  // Wander direction — computed once per instance
  if (master?.movement === 'wander' && !wanderRef.current) {
    const goRight = bug.x < 50
    const distPct = goRight ? (110 - bug.x) : (bug.x + 10)
    const distPx = distPct * lookView.get().worldW / 100
    const speed = 80 + Math.random() * 50
    const dur = distPx / speed
    wanderRef.current = {
      dx: `${goRight ? distPx : -distPx}px`,
      dy: `${(Math.random() * 2 - 1) * 50}px`,
      dur: `${dur.toFixed(1)}s`,
      goRight,
    }
  }

  // Sway: flip every half-cycle (2.5s)
  useEffect(() => {
    if (master?.movement !== 'sway') return
    const interval = setInterval(() => setFacingRight((f) => !f), 2500)
    return () => clearInterval(interval)
  }, [master?.movement])

  useEffect(() => {
    if (isCapturing && master?.rarity === 'rare') setShowParticles(true)
  }, [isCapturing, master?.rarity])

  // トンボとチョウ：画面の外から入り、飛び回って出ていく
  const flight = master?.movement === 'fly' ? master.flight : undefined
  const fieldScale = master?.fieldScale ?? 1
  useEffect(() => {
    const button = buttonRef.current
    const pose = poseRef.current
    const area = button?.parentElement
    if (!flight || !button || !pose || !area) return
    let move: Animation | null = null
    let turn: Animation | null = null
    const stop = () => {
      if (move) move.onfinish = null
      move?.cancel()
      turn?.cancel()
    }
    const start = (from?: Vec) => {
      // 今見ている画面のすぐ外から入り、通りぬける
      const { x: viewX, viewW } = lookView.get()
      const plan = planFlight({ width: viewW, height: area.clientHeight, ...flight }, lastSide, Math.random, from && { x: from.x - viewX, y: from.y })
      if (plan.from) lastSide = plan.from
      stop()
      const timing = { duration: plan.durationMs, fill: 'both' as const }
      move = button.animate(plan.frames.map((f) => ({
        offset: f.at,
        transform: `translate(${viewX + f.x}px, ${f.y}px) translate(-50%, -50%)`,
      })), timing)
      turn = pose.animate(plan.frames.map((f) => {
        // 絵の頭の上向き分を少し戻してから、進む向きへ傾ける
        const angle = f.climb * 0.8 - flight.noseUp * 0.6
        return {
          offset: f.at,
          transform: `rotate(${f.right ? -angle : angle}deg) scale(${f.right ? -fieldScale : fieldScale}, ${fieldScale})`,
        }
      }), timing)
      const last = plan.frames[plan.frames.length - 1]
      move.onfinish = () => {
        // 見回して追いかけてきたら、目の前で消えないように、そのまま飛び続ける
        const view = lookView.get()
        const at = { x: viewX + last.x, y: last.y }
        const inView = at.x > view.x - EDGE_PX && at.x < view.x + view.viewW + EDGE_PX && at.y > -EDGE_PX
        if (inView && performance.now() - bornAt < FLYER_LIFE_MS) start(at)
        else if (inView) button.animate([{ opacity: 0 }], { duration: 700, fill: 'forwards' }).onfinish = () => onCaptureComplete(bug.instanceId)
        else onCaptureComplete(bug.instanceId)
      }
    }
    const bornAt = performance.now()
    start()
    flightRef.current = { pause: () => { move?.pause(); turn?.pause() }, restart: start }
    return () => {
      flightRef.current = null
      stop()
    }
  }, [flight, fieldScale, bug.instanceId, onCaptureComplete])

  // よけ終わって場所が移ったら、よける動きの分のずれを外す（同じ描画の中で入れかわるので、とんで見えない）
  useLayoutEffect(() => {
    if (!landedRef.current) return
    landedRef.current = false
    dodgeRef.current?.cancel()
    dodgeRef.current = null
  }, [bug])

  useEffect(() => {
    register(bug.instanceId, { target, capture: handleTap, dodge })
    return () => register(bug.instanceId, null)
  })

  if (!master) return null

  const rarityColor = RARITY_COLOR[master.rarity]
  const rarityOpacity = RARITY_OPACITY[master.rarity]

  const movementClass =
    master.movement === 'sway' ? styles.sway :
    master.movement === 'wander' ? styles.wander :
    master.movement === 'fly' ? styles.fly : ''

  // Determine horizontal flip
  const flipHorizontal =
    (master.movement === 'sway' && facingRight) ||
    (master.movement === 'wander' && (wanderRef.current?.goRight ?? false))

  const scale = fieldScale
  const flipStyle: React.CSSProperties = { transform: `scale(${flipHorizontal ? -scale : scale}, ${scale})` }

  const inlineStyle = {
    left: flight ? 0 : `${bug.x}%`,
    top: flight ? 0 : `${bug.y}%`,
    opacity: rarityOpacity,
    '--rarity-color': rarityColor,
    ...(wanderRef.current ? {
      '--wander-dx': wanderRef.current.dx,
      '--wander-dy': wanderRef.current.dy,
      '--wander-dur': wanderRef.current.dur,
    } : {}),
  } as React.CSSProperties

  function target() {
    const button = buttonRef.current
    const pose = poseRef.current
    if (bug.state !== 'idle' || dodgeRef.current || !button || !pose) return null
    const rect = button.getBoundingClientRect()
    const body = HIT_AREAS[bug.bugId] ?? { x: 0, y: 0, r: SPRITE_PX / 4 }
    // 絵の中での本体のずれを、今の向き・傾き・大きさに合わせる
    const m = new DOMMatrix(getComputedStyle(pose).transform)
    return {
      x: rect.left + rect.width / 2 + m.a * body.x + m.c * body.y,
      y: rect.top + rect.height / 2 + m.b * body.x + m.d * body.y,
      radius: catchRadius(body.r * fieldScale),
    }
  }

  function dodge(tap: Vec) {
    const button = buttonRef.current
    const pose = poseRef.current
    const area = button?.parentElement
    const stage = stageMap.get(useGameStore.getState().currentStageId)
    if (!button || !pose || !area || !stage || dodgeRef.current) return
    const width = area.clientWidth
    const height = area.clientHeight
    const rect = button.getBoundingClientRect()
    const frame = area.getBoundingClientRect()
    const now = { x: rect.left + rect.width / 2 - frame.left, y: rect.top + rect.height / 2 - frame.top }
    const at = { x: tap.x - frame.left, y: tap.y - frame.top }
    const view = lookView.get()
    const box = { xMin: view.x + EDGE_PX, xMax: view.x + view.viewW - EDGE_PX, yMin: EDGE_PX * 1.6, yMax: height - EDGE_PX }
    const base = { x: (bug.x / 100) * width, y: (bug.y / 100) * height }

    let dx = 0
    let dy = 0
    if (flight) {
      const to = dodgeInAir(now, at, { ...box, yMin: Math.max(box.yMin, flight.yMin * height), yMax: Math.min(box.yMax, flight.yMax * height) })
      dx = to.x - now.x
      dy = to.y - now.y
    } else if (wanderRef.current) {
      // 横切って飛ぶ虫は、進む向きへよけて、そのまま飛んでいく
      const to = dodgeInAir(now, at, box, wanderRef.current.goRight ? 1 : -1)
      dx = to.x - now.x
      dy = to.y - now.y
    } else {
      const px = (v: number, full: number) => (v / 100) * full
      // 見えない所へ跳んで見失わないように、今見えている範囲の中でよける
      const all = bugAreas(bug.bugId, stage)
      const inView = clipToView(all, (box.xMin / width) * 100, (box.xMax / width) * 100)
      const areas = (inView.length ? inView : all).map((a) => ({
        xMin: px(a.xMin, width), xMax: px(a.xMax, width), yMin: px(a.yMin, height), yMax: px(a.yMax, height),
      }))
      const others = useGameStore.getState().activeBugs
        .filter((b) => b.instanceId !== bug.instanceId && b.state === 'idle')
        .map((b) => ({ x: px(b.x, width), y: px(b.y, height) }))
      const to = dodgeOnGround(base, at, areas, others)
      dx = to.x - base.x
      dy = to.y - base.y
    }

    flightRef.current?.pause()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timing = { delay: DODGE_DELAY_MS, duration: DODGE_MS, fill: 'both' as const }
    const hop = reduced ? 0 : 24
    // ヒョンと弧を描いてよける
    const jump = button.animate([
      { translate: '0px 0px', easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' },
      { translate: `${dx * 0.62}px ${dy * 0.62 - hop}px`, offset: 0.45, easing: 'cubic-bezier(0.5, 0, 0.6, 1)' },
      { translate: `${dx}px ${dy}px` },
    ], timing)
    if (!reduced) {
      const lean = dx >= 0 ? 16 : -16
      pose.animate([
        { rotate: '0deg', scale: '1' },
        { rotate: `${lean}deg`, scale: '1.12', offset: 0.4 },
        { rotate: `${-lean * 0.35}deg`, scale: '0.96', offset: 0.85 },
        { rotate: '0deg', scale: '1' },
      ], { delay: DODGE_DELAY_MS, duration: DODGE_MS, easing: 'ease-out' })
    }
    dodgeRef.current = jump
    jump.onfinish = () => {
      if (flightRef.current) {
        flightRef.current.restart({ x: now.x + dx, y: now.y + dy })
        jump.cancel()
        dodgeRef.current = null
      } else {
        landedRef.current = true
        useGameStore.getState().moveBug(bug.instanceId, ((base.x + dx) / width) * 100, ((base.y + dy) / height) * 100)
      }
    }
  }

  function handleTap() {
    if (bug.state !== 'idle') return
    const rect = buttonRef.current?.getBoundingClientRect()
    const img = imgRef.current
    if (!rect || !img) return
    // 飛んでいる間の傾きと左右の向きを、そのまま網の中へ引きつぐ
    const m = new DOMMatrix(poseRef.current ? getComputedStyle(poseRef.current).transform : undefined)
    onCapture(bug.instanceId, bug.bugId, rect, {
      img,
      size: SPRITE_PX * scale,
      flip: m.a * m.d - m.b * m.c < 0,
      tilt: Math.atan2(-m.c, m.d),
    })
  }

  function handleAnimationEnd(e: React.AnimationEvent) {
    if (e.target !== e.currentTarget) return
    if (isCapturing || isDespawning) {
      onCaptureComplete(bug.instanceId)
    } else if (isWander) {
      if (!spawnEndedRef.current) {
        spawnEndedRef.current = true   // first = bug-spawn
      } else {
        onCaptureComplete(bug.instanceId)  // second = bug-wander exit
      }
    }
  }

  return (
    <button
      ref={buttonRef}
      className={`${styles.bug} ${movementClass} ${isCapturing ? styles.capturing : ''} ${isDespawning ? styles.despawning : ''}`}
      style={inlineStyle}
      // 指やマウスは StageScreen が判定する。ここはキーボードなどの操作（detail が 0）だけ
      onClick={(e) => { if (e.detail === 0) handleTap() }}
      onAnimationEnd={handleAnimationEnd}
      onFocus={(e) => {
        // 指やマウスで押したときは動かさない
        if (e.currentTarget.matches(':focus-visible')) onFocus(e.currentTarget.offsetLeft + new DOMMatrix(getComputedStyle(e.currentTarget).transform).e + e.currentTarget.offsetWidth / 2)
      }}
      aria-label={master.name}
      data-idle={bug.state === 'idle' || undefined}
      data-escaped={bug.escaped || undefined}
    >
      {/* Wrapper div handles horizontal flip without conflicting with animation */}
      <div ref={poseRef} style={flipStyle}>
        <img
          ref={imgRef}
          className={`${styles.sprite} ${master.zone === 'grass' || master.outline ? styles.outlined : ''} ${master.flap ? styles[`flap_${master.flap}`] : ''}`}
          src={`${import.meta.env.BASE_URL}bugs/${master.id}.png`}
          alt={master.name}
          draggable={false}
        />
      </div>
      {showParticles && [
        { px: -30, py: -28 }, { px: 28, py: -24 },
        { px: -22, py: 26 },  { px: 26, py: 30 },
      ].map((offset, i) => (
        <span
          key={i}
          className={styles.particle}
          style={{ '--px': `${offset.px}px`, '--py': `${offset.py}px`, animationDelay: `${i * 30}ms` } as React.CSSProperties}
          onAnimationEnd={i === 3 ? () => setShowParticles(false) : undefined}
        >🍃</span>
      ))}
    </button>
  )
})
