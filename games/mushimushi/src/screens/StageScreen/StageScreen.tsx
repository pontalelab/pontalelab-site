import { useState, useCallback, useEffect, useRef } from 'react'
import { useGameStore } from '../../stores/gameStore'
import { useEncyclopediaStore } from '../../stores/encyclopediaStore'
import { stageMap } from '../../data/stages'
import { bugMap } from '../../data/bugs'
import { useSpawnLoop } from '../../hooks/useSpawnLoop'
import { useLookAround } from '../../hooks/useLookAround'
import { lookView } from '../../systems/lookView'
import { lookRange } from '../../systems/lookAround'
import { BugSprite, type BugHandle } from '../../components/BugSprite/BugSprite'
import { BackgroundMotion } from '../../components/BackgroundMotion/BackgroundMotion'
import { Foreground } from '../../components/Foreground/Foreground'
import { CatchNet } from '../../components/CatchNet/CatchNet'
import { MissNet } from '../../components/CatchNet/MissNet'
import type { BugLook } from '../../components/CatchNet/drawNet'
import type { Vec } from '../../systems/netMotion'
import { catchChance, nearestTarget } from '../../systems/catchJudge'
import { processCatch, type ScreenEffect } from '../../systems/captureSystem'
import { saveGame } from '../../systems/saveSystem'
import { audioSystem } from '../../systems/audioSystem'
import { barSlot, BAR_HEIGHT_RATIO } from '../../systems/captureBar'
import { pickNextStage } from '../../systems/stagePicker'
import type { ScreenName } from '../../types/screen'
import { SCREENS } from '../../constants/screens'
import { CAPTURES_PER_STAGE } from '../../constants/run'
import { HudButton } from './components/HudButton/HudButton'
import { EdgeRustle } from './components/EdgeRustle/EdgeRustle'
import { LookHint } from './components/LookHint/LookHint'
import { SwipeHint } from './components/SwipeHint/SwipeHint'
import { BottomInfoArea } from './components/BottomInfoArea/BottomInfoArea'
import styles from './StageScreen.module.css'

const SCREEN_EFFECT_CLASS: Record<ScreenEffect, string> = {
  darken: styles.darken,
  special: styles.special,
}

// ── CaptureReveal: field → center → bottom bar ──

interface RevealEntry {
  key: string
  bugId: string
  bugName: string
  /** 網の中の虫の中心と、絵の大きさ（ここから大きくする） */
  from: Vec
  size: number
  targetIndex: number
}

interface NetEntry {
  id: string
  at: Vec
  look: BugLook
  reveal: Omit<RevealEntry, 'from'>
}

// Below this many px of downward pointer travel (with more vertical than
// horizontal movement), the held-up reveal is sent to the bottom bar early.
const SWIPE_DOWN_THRESHOLD_PX = 55
// Extra vertical space reserved below the reveal image for the name text
// AND the swipe-down hint that appears under it (must stay in sync between
// the animation-target calc below and the initial-position calc used for
// the JSX `top` styles, or the two will visually drift apart).
const TEXT_AND_HINT_BLOCK_PX = 76
const HINT_GAP_PX = 40
// 名前が出てから、ひと呼吸おいて指を見せる。指が1回なぞり終えたら、虫が自動で下へ飛ぶ
const HINT_DELAY_MS = 700
const HINT_CYCLE_MS = 2000

function CaptureReveal({ bugId, bugName, from, size, targetIndex, onComplete }: RevealEntry & { onComplete: () => void }) {
  const imgRef = useRef<HTMLImageElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const img = imgRef.current
    const txt = textRef.current
    const bg = backdropRef.current
    const hint = hintRef.current
    if (!img || !txt || !bg || !hint) return

    // Reveal size: 88% of screen width, max 340px
    const revealSize = Math.min(340, Math.floor(window.innerWidth * 0.88))
    const barHeight = window.innerHeight * BAR_HEIGHT_RATIO
    // 下の「つかまえた虫」の、置く場所の中心へ
    const slot = barSlot(targetIndex, window.innerWidth, window.innerHeight)
    const endScale = slot.size / revealSize
    const tx = slot.left + slot.size / 2 - revealSize / 2
    const ty = window.innerHeight - slot.bottom - slot.size / 2 - revealSize / 2

    // Center display position
    const sx = from.x - revealSize / 2
    const sy = from.y - revealSize / 2
    const cx = window.innerWidth / 2 - revealSize / 2
    const usableTop = 70
    const usableBottom = window.innerHeight - barHeight
    const blockHeight = revealSize + 4 + TEXT_AND_HINT_BLOCK_PX
    const cy = usableTop + Math.max(0, (usableBottom - usableTop - blockHeight) / 2)

    bg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'forwards' })

    // Set img size dynamically
    img.style.width = `${revealSize}px`
    img.style.height = `${revealSize}px`

    const phase1 = img.animate([
      { transform: `translate(${sx}px, ${sy}px) scale(${size / revealSize})` },
      { transform: `translate(${cx}px, ${cy}px) scale(1)` },
    ], { duration: 500, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'forwards' })

    txt.animate([
      { opacity: 0, transform: 'translateY(10px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 300, delay: 450, easing: 'ease-out', fill: 'forwards' })

    let finished = false
    let holdTimer: ReturnType<typeof setTimeout> | null = null
    let tracking = false
    let startX = 0
    let startY = 0

    const onPointerDown = (e: PointerEvent) => {
      tracking = true
      startX = e.clientX
      startY = e.clientY
    }
    const onPointerMove = (e: PointerEvent) => {
      if (!tracking) return
      const dy = e.clientY - startY
      const dx = Math.abs(e.clientX - startX)
      // Mostly-downward swipe past the threshold: send it to the bar now.
      if (dy > SWIPE_DOWN_THRESHOLD_PX && dy > dx) {
        tracking = false
        flyToBar()
      }
    }
    const onPointerUp = () => { tracking = false }

    const stopGestureListening = () => {
      bg.removeEventListener('pointerdown', onPointerDown)
      bg.removeEventListener('pointermove', onPointerMove)
      bg.removeEventListener('pointerup', onPointerUp)
      bg.removeEventListener('pointercancel', onPointerUp)
      bg.style.pointerEvents = 'none'
      bg.style.touchAction = ''
    }

    const flyToBar = () => {
      if (finished) return
      finished = true
      if (holdTimer) clearTimeout(holdTimer)
      hint.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' })
      stopGestureListening()
      bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' })
      txt.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' })
      const phase3 = img.animate([
        { transform: `translate(${cx}px, ${cy}px) scale(1)` },
        { transform: `translate(${tx}px, ${ty}px) scale(${endScale})` },
      ], { duration: 480, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' })
      phase3.onfinish = onComplete
    }

    phase1.onfinish = () => {
      // Once the bug has arrived at the center, let the child swipe it down
      // to the bar right away instead of waiting out the full hold.
      bg.style.pointerEvents = 'auto'
      bg.style.touchAction = 'none'
      bg.addEventListener('pointerdown', onPointerDown)
      bg.addEventListener('pointermove', onPointerMove)
      bg.addEventListener('pointerup', onPointerUp)
      bg.addEventListener('pointercancel', onPointerUp)

      // 指の動きを、見え始めたところから始める
      for (const a of hint.getAnimations({ subtree: true })) a.currentTime = -HINT_DELAY_MS
      hint.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay: HINT_DELAY_MS, fill: 'forwards' })

      holdTimer = setTimeout(flyToBar, HINT_DELAY_MS + HINT_CYCLE_MS * 0.9)
    }

    return () => {
      phase1.cancel()
      if (holdTimer) clearTimeout(holdTimer)
      stopGestureListening()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const _revealSize = Math.min(340, Math.floor(window.innerWidth * 0.88))
  const _barHeight = window.innerHeight * BAR_HEIGHT_RATIO
  const _usableTop = 70
  const _blockHeight = _revealSize + 4 + TEXT_AND_HINT_BLOCK_PX
  const _cy = _usableTop + Math.max(0, (window.innerHeight - _barHeight - _usableTop - _blockHeight) / 2)
  const textTop = _cy + _revealSize + 4
  // 長い名前でも1行に収める（1文字の幅は、文字の大きさの約1.08倍）
  const message = `${bugName}はっけん！`
  const textSize = Math.min(25.6, (window.innerWidth * 0.94) / (message.length * 1.08))
  const hintTop = textTop + HINT_GAP_PX

  return (
    <>
      <div
        ref={backdropRef}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.52)',
          zIndex: 498, pointerEvents: 'none', opacity: 0,
        }}
      />
      <img
        ref={imgRef}
        src={`${import.meta.env.BASE_URL}bugs/${bugId}.png`}
        style={{
          position: 'fixed', top: 0, left: 0,
          width: '340px', height: '340px',
          objectFit: 'contain', pointerEvents: 'none',
          zIndex: 500, willChange: 'transform',
          filter: 'drop-shadow(0 4px 24px rgba(0,0,0,0.55))',
        }}
      />
      <div
        ref={textRef}
        style={{
          position: 'fixed', top: `${textTop}px`, left: 0, right: 0,
          textAlign: 'center', pointerEvents: 'none',
          zIndex: 500, opacity: 0,
          color: '#fff', fontSize: `${textSize}px`, whiteSpace: 'nowrap', fontWeight: '700',
          letterSpacing: '0.08em',
          textShadow: '0 2px 16px rgba(0,0,0,0.8), 0 0 40px rgba(255,255,200,0.3)',
        }}
      >
        {message}
      </div>
      <div
        ref={hintRef}
        style={{
          position: 'fixed', top: `${hintTop}px`, left: 0, right: 0,
          pointerEvents: 'none', zIndex: 500, opacity: 0,
        }}
      >
        <SwipeHint />
      </div>
    </>
  )
}

// ── Stage transition overlay ──
function StageTransitionOverlay({
  nextStageId,
  onStageSwitch,
  onDone,
}: {
  nextStageId: string | null
  onStageSwitch: () => void
  onDone: () => void
}) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLParagraphElement>(null)

  const message = nextStageId
    ? 'もっと むしを\nさがしにいこう！'
    : 'たのしかったね！\nまたあそぼう！'

  useEffect(() => {
    const overlay = overlayRef.current
    const text = textRef.current
    if (!overlay || !text) return

    // Phase 1: fade to black (0.6s)
    const fadeIn = overlay.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: 600, easing: 'ease-out', fill: 'forwards' }
    )

    fadeIn.onfinish = () => {
      // Text appears
      text.animate(
        [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 350, easing: 'ease-out', fill: 'forwards' }
      )

      // After 1.5s: switch stage BGM (while still dark)
      const t1 = setTimeout(() => {
        onStageSwitch()

        // After 1s of new BGM playing: fade out overlay
        const t2 = setTimeout(() => {
          text.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' })
          const fadeOut = overlay.animate(
            [{ opacity: 1 }, { opacity: 0 }],
            { duration: 700, easing: 'ease-in', fill: 'forwards' }
          )
          fadeOut.onfinish = onDone
        }, 1000)
        return () => clearTimeout(t2)
      }, 1500)

      return () => clearTimeout(t1)
    }

    return () => { fadeIn.cancel() }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div
      ref={overlayRef}
      style={{
        position: 'fixed', inset: 0,
        background: '#080806',
        zIndex: 600,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        opacity: 0,
      }}
    >
      <p
        ref={textRef}
        style={{
          color: '#e8e4de',
          fontSize: '1.5rem', fontWeight: '600',
          letterSpacing: '0.1em', textAlign: 'center', lineHeight: 1.9,
          opacity: 0, padding: '0 40px', whiteSpace: 'pre-line',
        }}
      >
        {message}
      </p>
    </div>
  )
}

// ──────────────────────────────────────────────

interface Props {
  onNavigate: (screen: ScreenName) => void
}

export function StageScreen({ onNavigate }: Props) {
  const currentStageId = useGameStore((s) => s.currentStageId)
  const captureBugInStore = useGameStore((s) => s.captureBug)
  const removeBugFromStore = useGameStore((s) => s.removeBug)
  const escapeBug = useGameStore((s) => s.escapeBug)
  const setStage = useGameStore((s) => s.setStage)
  const discoverBug = useEncyclopediaStore((s) => s.discoverBug)
  const incrementCapture = useEncyclopediaStore((s) => s.incrementCapture)
  const stage = stageMap.get(currentStageId)
  const hasLookedAround = useGameStore((s) => s.hasLookedAround)
  const [screenEffect, setScreenEffect] = useState<ScreenEffect | null>(null)
  const [runCaptures, setRunCaptures] = useState<string[]>([])
  const [revealQueue, setRevealQueue] = useState<RevealEntry[]>([])
  const [nets, setNets] = useState<NetEntry[]>([])
  const [miss, setMiss] = useState<{ id: number; at: Vec } | null>(null)
  const [transition, setTransition] = useState<{ nextStageId: string | null } | null>(null)
  const bugHandlesRef = useRef(new Map<string, BugHandle>())
  const fieldRef = useRef<HTMLDivElement>(null)
  const backgroundRef = useRef<HTMLDivElement>(null)
  const activeBugs = useSpawnLoop((instanceId) => {
    const at = bugHandlesRef.current.get(instanceId)?.target()
    return !!at && at.x > 0 && at.x < lookView.get().viewW && at.y > 0
  })
  const captureCountRef = useRef(0)
  const runCaptureCountRef = useRef(0)
  const pendingRevealCountRef = useRef(0)
  const stageDoneRef = useRef(false)
  const navInfoRef = useRef<{ nextStageId: string | null } | null>(null)

  useEffect(() => {
    if (stage) audioSystem.setBgm(stage.bgm)
  }, [stage])

  useEffect(() => {
    captureCountRef.current = 0
    pendingRevealCountRef.current = 0
    stageDoneRef.current = false
    navInfoRef.current = null
  }, [currentStageId])

  const handleRevealComplete = useCallback((key: string, bugId: string) => {
    setRevealQueue((prev) => prev.filter((r) => r.key !== key))
    setRunCaptures((prev) => [...prev, bugId])
    pendingRevealCountRef.current = Math.max(0, pendingRevealCountRef.current - 1)

    if (navInfoRef.current !== null && pendingRevealCountRef.current === 0) {
      const nav = navInfoRef.current
      navInfoRef.current = null
      setTransition({ nextStageId: nav.nextStageId })
    }
  }, [])

  const handleCapture = useCallback((instanceId: string, _bugId: string, rect: DOMRect, look: BugLook) => {
    if (stageDoneRef.current) return
    const bug = useGameStore.getState().activeBugs.find((b) => b.instanceId === instanceId)
    if (!bug) return
    const result = processCatch(bug)
    if (!result) return

    captureBugInStore(instanceId)
    discoverBug(result.bugId)
    incrementCapture(result.bugId)
    saveGame()
    if (result.screenEffect) setScreenEffect(result.screenEffect)

    // 網は1本だけ。空振りの途中なら、つかまえる網に持ちかえる
    setMiss(null)
    // 網を振る。虫をすくい上げたところで「はっけん！」へつなぐ
    const targetIndex = runCaptureCountRef.current
    runCaptureCountRef.current += 1
    pendingRevealCountRef.current += 1
    setNets((prev) => [...prev, {
      id: instanceId,
      at: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
      look,
      reveal: { key: instanceId, bugId: result.bugId, bugName: result.bugName, size: look.size, targetIndex },
    }])

    captureCountRef.current += 1
    if (captureCountRef.current >= CAPTURES_PER_STAGE) {
      stageDoneRef.current = true
      navInfoRef.current = { nextStageId: pickNextStage(currentStageId) }
    }
  }, [captureBugInStore, discoverBug, incrementCapture, currentStageId])

  const registerBug = useCallback((instanceId: string, handle: BugHandle | null) => {
    if (handle) bugHandlesRef.current.set(instanceId, handle)
    else bugHandlesRef.current.delete(instanceId)
  }, [])

  const busy = nets.length > 0 || revealQueue.length > 0

  // 指がふれた瞬間に、一番近い虫とつかまえやすさを決めておき、タップと決まったら網を振る。
  // つかまらなければ網は空を切り、虫がよける
  const aim = (at: Vec) => {
    const targets = [...bugHandlesRef.current].flatMap(([id, handle]) => {
      const t = handle.target()
      return t ? [{ ...t, id }] : []
    })
    const hit = nearestTarget(at, targets)
    return () => {
      if (stageDoneRef.current) return
      const id = hit?.target.id
      const handle = id === undefined ? undefined : bugHandlesRef.current.get(id)
      if (!hit || id === undefined || !handle?.target()) {
        if (!miss && !busy) setMiss({ id: performance.now(), at })
        return
      }
      const escaped = useGameStore.getState().activeBugs.find((b) => b.instanceId === id)?.escaped ?? false
      if (Math.random() < (catchChance(hit.ratio, escaped) ?? 0)) {
        handle.capture()
      } else if (!busy) {
        escapeBug(id)
        handle.dodge(at)
        setMiss({ id: performance.now(), at })
      }
    }
  }

  const { screenRef, size, press, showAt } = useLookAround({
    stageId: currentStageId,
    focusX: stage?.focusX ?? 0.5,
    locked: busy || transition !== null,
    aim,
    onLook: () => {
      if (useGameStore.getState().hasLookedAround) return
      useGameStore.getState().markLookedAround()
      saveGame()
    },
  })
  const canLook = lookRange(size.viewW, size.worldW) !== null

  // 見ている所に合わせて、止まった背景の絵と、虫のいる層を動かす
  useEffect(() => lookView.subscribe(({ x }) => {
    if (fieldRef.current) fieldRef.current.style.transform = `translate3d(${-x}px, 0, 0)`
    if (backgroundRef.current) backgroundRef.current.style.backgroundPosition = `${lookView.focus() * 100}% 50%`
  }), [])

  /** 見えていない側のうち、とまっている虫などがいる側 */
  const hiddenSides = () => {
    const sides = new Set<'left' | 'right'>()
    for (const { instanceId, bugId } of useGameStore.getState().activeBugs) {
      const at = bugMap.get(bugId)?.movement === 'fly' ? null : bugHandlesRef.current.get(instanceId)?.target()
      if (at && at.x < 0) sides.add('left')
      if (at && at.x > lookView.get().viewW) sides.add('right')
    }
    return [...sides]
  }

  const handleCaptureComplete = useCallback((instanceId: string) => {
    removeBugFromStore(instanceId)
  }, [removeBugFromStore])

  return (
    <div ref={screenRef} className={styles.screen}>
      <div
        ref={backgroundRef}
        className={styles.background}
        data-bg={stage?.background}
        style={stage ? {
          backgroundImage: `url('${import.meta.env.BASE_URL}bg/${stage.background}.png')`,
        } : undefined}
      >
        {stage && <BackgroundMotion key={stage.background} name={stage.background} />}
      </div>

      {stage?.timeOfDay === 'night' && (
        <div className={styles.particleLayer} aria-hidden="true">
          <span className={styles.mote1} />
          <span className={styles.mote2} />
          <span className={styles.mote3} />
        </div>
      )}

      {screenEffect && (
        <div
          className={`${styles.screenEffect} ${SCREEN_EFFECT_CLASS[screenEffect]}`}
          onAnimationEnd={() => setScreenEffect(null)}
        />
      )}

      <div className={styles.hud}>
        <HudButton icon="←" label="もどる" onClick={() => onNavigate(SCREENS.HOME)} />
        <div className={styles.hudCenter} />
        <HudButton icon="≡" label="図鑑" onClick={() => onNavigate(SCREENS.ENCYCLOPEDIA_LIST)} />
      </div>

      <div ref={fieldRef} className={styles.spawnArea} style={{ width: size.worldW }} {...press}>
        {activeBugs.map((bug) => (
          <BugSprite
            key={bug.instanceId}
            bug={bug}
            onCapture={handleCapture}
            onCaptureComplete={handleCaptureComplete}
            register={registerBug}
            onFocus={showAt}
          />
        ))}
      </div>

      {stage && <Foreground name={stage.background} viewW={size.viewW} worldW={size.worldW} focusX={stage.focusX} />}
      {stage && canLook && <EdgeRustle name={stage.background} hiddenSides={hiddenSides} paused={busy || transition !== null} />}
      {canLook && !hasLookedAround && !busy && !transition && <LookHint />}

      {miss && <MissNet key={miss.id} at={miss.at} onDone={() => setMiss(null)} />}

      {nets.map((net) => (
        <CatchNet
          key={net.id}
          at={net.at}
          look={net.look}
          onCaught={(from) => setRevealQueue((prev) => [...prev, { ...net.reveal, from }])}
          onDone={() => setNets((prev) => prev.filter((n) => n.id !== net.id))}
        />
      ))}

      {revealQueue[0] && (
        <CaptureReveal
          key={revealQueue[0].key}
          bugId={revealQueue[0].bugId}
          bugName={revealQueue[0].bugName}
          from={revealQueue[0].from}
          size={revealQueue[0].size}
          targetIndex={revealQueue[0].targetIndex}
          onComplete={() => handleRevealComplete(revealQueue[0].key, revealQueue[0].bugId)}
        />
      )}

      <BottomInfoArea runCaptures={runCaptures} />

      {transition && (
        <StageTransitionOverlay
          nextStageId={transition.nextStageId}
          onStageSwitch={() => {
            if (transition.nextStageId) {
              setStage(transition.nextStageId)
              const bgm = stageMap.get(transition.nextStageId)?.bgm
              if (bgm) audioSystem.setBgm(bgm)
            }
          }}
          onDone={() => {
            setTransition(null)
            if (!transition.nextStageId) {
              audioSystem.suspend()
              useGameStore.getState().setLastRunCaptures(runCaptures)
              onNavigate(SCREENS.RUN_RESULT)
            }
          }}
        />
      )}
    </div>
  )
}
