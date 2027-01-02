/**
 * トンボとチョウの飛び方。画面の外から入り、向きを変えながら、別の所から出ていく。
 * トンボ（glide）はすいっと進んで、ときどき止まりかける。チョウ（flutter）は、ひらひら上下しながらゆっくり進む
 */

type Point = { x: number; y: number }
export type Side = 'left' | 'right' | 'top'

export type FlightArea = {
  width: number
  height: number
  /** 飛ぶ高さの範囲（0＝上、1＝下の表示のすぐ上） */
  yMin: number
  yMax: number
  style?: 'glide' | 'flutter'
  /** すばやく飛ぶ虫。速さを上げ、そのぶん長い道のりを飛ばせる */
  fast?: boolean
}

export type FlightFrame = Point & {
  /** 0〜1。全体の時間のうち、いつか */
  at: number
  /** 上を向く角度（度）。進む向きに合わせる */
  climb: number
  /** 右へ進んでいるか */
  right: boolean
}

/** from は入ってきた側。途中から飛び直したときは null */
export type Flight = { from: Side | null; to: Side; durationMs: number; frames: FlightFrame[] }

/** 画面の外へ出す余裕（虫の絵より大きく） */
const MARGIN = 80
/** ふだんの速さ（px/秒） */
const SPEED = { glide: 165, flutter: 105 }
/** 小さな子でもタップできる速さと、消える時間（12秒）の両方に収める */
const MIN_MS = 7500
const MAX_MS = 11500
/** よけた所から飛び直すときの、飛んでいる時間 */
const RESUME_MIN_MS = 4500
const RESUME_MAX_MS = 9500
/** すばやく飛ぶ虫の、速さの倍率と、多めに通る点の数 */
const FAST_SPEED = 1.7
const FAST_EXTRA_POINTS = 2
const STEPS_PER_LEG = 14
/** 止まる場所の近くで、ゆっくりになる範囲と、一番おそいときの速さの割合 */
const HOVER_RANGE = 85
const HOVER_SPEED = 0.13
/** チョウの上下のゆれ：はば（px）と、1回にかかる時間、描く細かさ */
const BOB_PX = 9
/** チョウが1回飛ぶ間に使う高さの幅（画面の高さに対する割合）。大きく上り下りさせない */
const FLUTTER_BAND = 0.16
const BOB_MS = 820
const BOB_STEP_MS = 90

function edgePoint(side: Side, area: FlightArea, random: () => number): Point {
  const y = area.height * (area.yMin + random() * (area.yMax - area.yMin))
  if (side === 'left') return { x: -MARGIN, y }
  if (side === 'right') return { x: area.width + MARGIN, y }
  return { x: area.width * (0.12 + random() * 0.76), y: -MARGIN }
}

const pick = <T>(list: T[], random: () => number) => list[Math.min(list.length - 1, Math.floor(random() * list.length))]

/** 前の点から離れた所を選ぶ。高い所と低い所を交互に通らせて、上下にも動かす */
function innerPoint(area: FlightArea, before: Point, high: boolean, random: () => number): Point {
  let best: Point = before
  let bestGap = -1
  for (let i = 0; i < 4; i++) {
    const level = (high ? 0 : 0.5) + random() * 0.5
    const p = {
      x: area.width * (0.12 + random() * 0.76),
      y: area.height * (area.yMin + level * (area.yMax - area.yMin)),
    }
    const gap = Math.abs(p.x - before.x) / area.width
    if (gap > bestGap) {
      best = p
      bestGap = gap
    }
    if (gap > 0.35) break
  }
  return best
}

/** 点を通るなめらかな曲線（Catmull-Rom） */
function curve(points: Point[]): Point[] {
  const out: Point[] = []
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [points[i - 1] ?? points[i], points[i], points[i + 1], points[i + 2] ?? points[i + 1]]
    for (let s = 0; s < STEPS_PER_LEG; s++) {
      const t = s / STEPS_PER_LEG
      const on = (k: 'x' | 'y') =>
        0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t
          + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)
      out.push({ x: on('x'), y: on('y') })
    }
  }
  out.push(points[points.length - 1])
  return out
}

/** 進む道すじに、ひらひらした上下のゆれを重ねる */
function addFlutter(frames: FlightFrame[], durationMs: number, random: () => number): FlightFrame[] {
  const shift = random() * Math.PI * 2
  const count = Math.round(durationMs / BOB_STEP_MS)
  let i = 0
  return Array.from({ length: count + 1 }, (_, k) => {
    const at = k / count
    while (i < frames.length - 2 && frames[i + 1].at < at) i++
    const a = frames[i]
    const b = frames[i + 1]
    const t = Math.min(1, Math.max(0, (at - a.at) / (b.at - a.at || 1)))
    const phase = (at * durationMs / BOB_MS) * Math.PI * 2 + shift
    // 2つの波を重ねて、同じゆれのくり返しに見えないようにする
    // 飛び始めの位置がずれないように、ゆれは少しずつ大きくする
    const grow = Math.min(1, (at * durationMs) / 500)
    const bob = grow * (Math.sin(phase) * BOB_PX + Math.sin(phase * 0.43 + 1) * BOB_PX * 0.8)
    const sideways = grow * Math.sin(phase * 0.61) * BOB_PX * 0.6
    return {
      at,
      x: a.x + (b.x - a.x) * t + sideways,
      y: a.y + (b.y - a.y) * t + bob,
      climb: a.climb * 0.35 - Math.cos(phase) * 9,
      right: a.right,
    }
  })
}

/** avoid には、前のトンボが入ってきた向きを渡す（続けて同じ所から出さない）。start があれば、そこから飛び始めて外へ出ていく */
export function planFlight(range: FlightArea, avoid: Side | null = null, random: () => number = Math.random, start?: Point): Flight {
  const style = range.style ?? 'glide'
  const speed = SPEED[style] * (range.fast ? FAST_SPEED : 1)
  // チョウは、飛ぶ高さを毎回ひとつ選び、その近くだけを飛ぶ
  const highest = range.yMax - FLUTTER_BAND
  const low = start
    ? Math.max(range.yMin, Math.min(highest, start.y / range.height - FLUTTER_BAND / 2))
    : range.yMin + random() * (highest - range.yMin)
  const area = style === 'flutter' ? { ...range, yMin: low, yMax: low + FLUTTER_BAND } : range
  // チョウと、低い所だけを飛ぶトンボは、上からは出入りしない
  const sides: Side[] = style === 'glide' && area.yMin < 0.3 ? ['left', 'right', 'top'] : ['left', 'right']
  const from = start ? null : pick(sides.filter((s) => s !== avoid), random)
  const to = pick(sides.filter((s) => s !== from), random)

  const points = [from ? edgePoint(from, area, random) : start!]
  const inner = (random() < 0.5 ? 2 : 3) - (start ? 1 : 0) + (range.fast ? FAST_EXTRA_POINTS : 0)
  let high = start ? start.y / range.height > (range.yMin + range.yMax) / 2 : from === 'top' ? false : random() < 0.5
  for (let i = 0; i < inner; i++) {
    points.push(innerPoint(area, points[points.length - 1], high, random))
    high = !high
  }
  const hovers = style === 'flutter' ? [] : points.slice(1).filter((_, i) => i === 0 || random() < 0.5)
  points.push(edgePoint(to, area, random))

  const path = curve(points)
  const times = [0]
  for (let i = 1; i < path.length; i++) {
    const near = Math.min(...hovers.map((h) => Math.hypot(path[i].x - h.x, path[i].y - h.y)))
    const slow = HOVER_SPEED + (1 - HOVER_SPEED) * Math.min(1, near / HOVER_RANGE)
    times.push(times[i - 1] + Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y) / (speed * slow))
  }
  const total = times[times.length - 1]

  let right = path[1].x > path[0].x
  const frames = path.map((p, i) => {
    const a = path[Math.max(0, i - 1)]
    const b = path[Math.min(path.length - 1, i + 1)]
    const dx = b.x - a.x
    const dy = b.y - a.y
    // ほぼ真上・真下へ進む間は、左右の向きを変えない
    if (Math.abs(dx) > 0.3 * Math.abs(dy)) right = dx > 0
    const climb = Math.atan2(-dy, Math.abs(dx)) * 180 / Math.PI
    return { ...p, at: times[i] / total, climb: Math.max(-65, Math.min(65, climb)), right }
  })
  const durationMs = start
    ? Math.max(RESUME_MIN_MS, Math.min(RESUME_MAX_MS, total * 1000))
    : Math.max(MIN_MS, Math.min(MAX_MS, total * 1000))
  return { from, to, durationMs, frames: style === 'flutter' ? addFlutter(frames, durationMs, random) : frames }
}
