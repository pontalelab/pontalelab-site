import { useState, useEffect, useRef, memo } from 'react'
import type { ActiveBug, Rarity } from '../../types'
import { bugMap } from '../../data/bugs'
import { RARITY_COLOR } from '../../data/rarity'
import { planFlight, type Side } from '../../systems/flightPath'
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

type Props = {
  bug: ActiveBug
  onCapture: (instanceId: string, bugId: string, rect: DOMRect, look: BugLook) => void
  onCaptureComplete: (instanceId: string) => void
}

export const BugSprite = memo(function BugSprite({ bug, onCapture, onCaptureComplete }: Props) {
  const [showParticles, setShowParticles] = useState(false)
  const [facingRight, setFacingRight] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const poseRef = useRef<HTMLDivElement>(null)
  const spawnEndedRef = useRef(false)
  const wanderRef = useRef<{ dx: string; dy: string; dur: string; goRight: boolean } | null>(null)

  const master = bugMap.get(bug.bugId)
  const isCapturing = bug.state === 'captured'
  const isDespawning = bug.state === 'despawning'
  const isWander = master?.movement === 'wander' && bug.state === 'idle'

  // Wander direction — computed once per instance
  if (master?.movement === 'wander' && !wanderRef.current) {
    const goRight = bug.x < 50
    const distPct = goRight ? (110 - bug.x) : (bug.x + 10)
    const distPx = distPct * window.innerWidth / 100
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
    const plan = planFlight({ width: area.clientWidth, height: area.clientHeight, ...flight }, lastSide)
    lastSide = plan.from
    const timing = { duration: plan.durationMs, fill: 'both' as const }
    const move = button.animate(plan.frames.map((f) => ({
      offset: f.at,
      transform: `translate(${f.x}px, ${f.y}px) translate(-50%, -50%)`,
    })), timing)
    const turn = pose.animate(plan.frames.map((f) => {
      // 絵の頭の上向き分を少し戻してから、進む向きへ傾ける
      const angle = f.climb * 0.8 - flight.noseUp * 0.6
      return {
        offset: f.at,
        transform: `rotate(${f.right ? -angle : angle}deg) scale(${f.right ? -fieldScale : fieldScale}, ${fieldScale})`,
      }
    }), timing)
    move.onfinish = () => onCaptureComplete(bug.instanceId)
    return () => {
      move.onfinish = null
      move.cancel()
      turn.cancel()
    }
  }, [flight, fieldScale, bug.instanceId, onCaptureComplete])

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
      // 指やマウスは、ふれた瞬間だけを使う。スマホでは後から届く click が、そばの別の虫に当たることがある
      onPointerDown={(e) => { if (e.button === 0) handleTap() }}
      // キーボードなどの操作（detail が 0）
      onClick={(e) => { if (e.detail === 0) handleTap() }}
      onAnimationEnd={handleAnimationEnd}
      aria-label={master.name}
      data-idle={bug.state === 'idle' || undefined}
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
