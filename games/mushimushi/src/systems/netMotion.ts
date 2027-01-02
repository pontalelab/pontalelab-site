/** 虫取り網の動き（時刻→形）。描画は components/CatchNet が行う */

export const SWING_MS = 270
export const COVER_MS = 330
export const SCOOP_MS = 220
/** 網を持ち上げ始めてから「はっけん！」につなぐまで */
export const REVEAL_AT_MS = SWING_MS + COVER_MS + 130
export const TOTAL_MS = SWING_MS + COVER_MS + SCOOP_MS
/** 空振りのとき、タップした所を通りすぎてから消えるまで */
export const FOLLOW_MS = 300
export const MISS_TOTAL_MS = SWING_MS + FOLLOW_MS
/** 空振りの網の大きさ（虫の大きさに換算）と、この網が届く半径 */
export const MISS_SIZE = 100
/** 動きを減らす設定のときの表示時間 */
export const REDUCED_MS = 350

export type Vec = { x: number; y: number }

export type NetPose = {
  /** 網の輪の中心 */
  hoop: Vec
  /** 輪の半径（横・縦。縦が小さいほど寝ている） */
  a: number
  b: number
  /** 輪の傾き（ラジアン） */
  tilt: number
  /** 輪の中心から網の袋の先までの向きと長さ */
  bag: Vec
  /** 持ち手の端（画面の外） */
  hand: Vec
  /** つかまった虫の位置と傾き */
  bug: Vec
  bugTilt: number
  /** 網全体の濃さ */
  alpha: number
  /** かぶせた瞬間からの経過 0〜1（まだなら null） */
  impact: number | null
}

export type NetScene = { /** ねらう所（虫の中心か、タップした所） */ bug: Vec; size: number; width: number; height: number }

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const smooth = (t: number) => t * t * (3 - 2 * t)
/** 少し行きすぎてから戻る */
const backOut = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2

/** 虫が右にいれば右から（1）、左にいれば左から（-1）振る */
export const swingSide = (bugX: number, width: number): 1 | -1 => (bugX >= width / 2 ? 1 : -1)

export const hoopRadius = (size: number) => Math.min(78, Math.max(48, size * 0.56))

export function netPose(ms: number, scene: NetScene): NetPose {
  const { bug, size, width, height } = scene
  const side = swingSide(bug.x, width)
  const a = hoopRadius(size)
  const reach = Math.min(width * 0.55, 380)
  const ground: Vec = { x: bug.x, y: bug.y + a * 0.34 }
  const grip: Vec = { x: bug.x + side * reach, y: height + 90 }
  const dome = a * 1.25

  if (ms < SWING_MS) {
    // 画面の下から弧を描いて、虫の上へ
    const t = clamp01(ms / SWING_MS)
    const e = t ** 1.5
    const from: Vec = { x: bug.x + side * (reach + a), y: height + a * 2.2 }
    const over: Vec = { x: bug.x + side * reach * 0.42, y: bug.y - Math.max(150, height * 0.24) }
    const at = (k: number): Vec => ({
      x: (1 - k) ** 2 * from.x + 2 * k * (1 - k) * over.x + k * k * ground.x,
      y: (1 - k) ** 2 * from.y + 2 * k * (1 - k) * over.y + k * k * ground.y,
    })
    const hoop = at(e)
    const before = at(Math.max(0, e - 0.06))
    const after = at(Math.min(1, e + 0.02))
    const dx = after.x - before.x
    const dy = after.y - before.y
    const len = Math.hypot(dx, dy) || 1
    // 袋は、動く向きと反対へなびく。着く直前に真上へそろう
    const settle = smooth(clamp01((t - 0.72) / 0.28))
    const bag = {
      x: lerp((-dx / len) * a * 1.7, 0, settle),
      y: lerp((-dy / len) * a * 1.7, -dome * 0.95, settle),
    }
    return {
      hoop, a, b: lerp(a * 0.82, a * 0.4, smooth(t)),
      tilt: lerp(side * 0.75, 0, smooth(t)),
      bag, hand: { x: grip.x + side * lerp(60, 0, e), y: grip.y },
      bug, bugTilt: 0, alpha: 1, impact: null,
    }
  }

  const c = ms - SWING_MS
  if (c < COVER_MS) {
    // ぱさっとかぶさり、中で虫がもがく
    const t = c / COVER_MS
    const drop = backOut(clamp01(t / 0.5))
    const fade = 1 - t
    const wiggle = Math.sin(t * Math.PI * 6) * fade
    return {
      hoop: ground, a: a * (1 + 0.08 * (1 - clamp01(t / 0.3))), b: a * 0.4, tilt: 0,
      bag: { x: wiggle * a * 0.16, y: -dome * lerp(0.62, 0.92, drop) },
      hand: grip,
      bug: { x: bug.x + wiggle * size * 0.05, y: bug.y - Math.abs(wiggle) * size * 0.05 },
      bugTilt: wiggle * 0.22, alpha: 1, impact: clamp01(t / 0.8),
    }
  }

  // くるっと返してすくい上げる。袋は下へ垂れ、虫はその中
  const t = clamp01((c - COVER_MS) / SCOOP_MS)
  const e = smooth(t)
  const lift = a * 1.15 * e
  const turn = -Math.PI / 2 + side * Math.PI * e
  const hoop = { x: ground.x + side * a * 0.25 * e, y: ground.y - lift }
  return {
    hoop, a, b: lerp(a * 0.4, a * 0.5, e), tilt: -side * 0.3 * Math.sin(Math.PI * e),
    bag: { x: Math.cos(turn) * dome * 0.95, y: Math.sin(turn) * dome * 0.95 },
    hand: { x: grip.x, y: grip.y - lift * 0.5 },
    bug: { x: lerp(bug.x, hoop.x, e), y: bug.y - lift * 0.35 },
    bugTilt: side * 0.2 * Math.sin(Math.PI * e),
    alpha: 1 - smooth(clamp01((t - 0.5) / 0.5)), impact: null,
  }
}

const curve = (p: Vec, q: Vec, r: Vec, k: number): Vec => ({
  x: (1 - k) ** 2 * p.x + 2 * k * (1 - k) * q.x + k * k * r.x,
  y: (1 - k) ** 2 * p.y + 2 * k * (1 - k) * q.y + k * k * r.y,
})

/** 空振り：弧を描いてタップした所を通り、止まらずに反対側へ振りぬく */
export function missPose(ms: number, scene: NetScene): NetPose {
  const { bug: target, size, width, height } = scene
  const side = swingSide(target.x, width)
  const a = hoopRadius(size)
  const reach = Math.min(width * 0.55, 380)
  const from: Vec = { x: target.x + side * (reach + a), y: height + a * 2.2 }
  const over: Vec = { x: target.x + side * reach * 0.42, y: target.y - Math.max(150, height * 0.24) }
  const under: Vec = { x: target.x + (target.x - over.x) * 0.5, y: target.y + (target.y - over.y) * 0.5 }
  const end: Vec = { x: target.x - side * a * 2.6, y: target.y - a * 0.3 }
  const at = (time: number): Vec => {
    if (time < SWING_MS) return curve(from, over, target, clamp01(time / SWING_MS) ** 1.5)
    return curve(target, under, end, 1 - (1 - clamp01((time - SWING_MS) / FOLLOW_MS)) ** 2)
  }
  const hoop = at(ms)
  const before = at(Math.max(0, Math.min(ms, MISS_TOTAL_MS - 20) - 20))
  const after = at(Math.min(MISS_TOTAL_MS, Math.max(ms, 20) + 20))
  const dx = after.x - before.x
  const dy = after.y - before.y
  const len = Math.hypot(dx, dy) || 1
  const t = clamp01(ms / MISS_TOTAL_MS)
  const past = clamp01((ms - SWING_MS) / FOLLOW_MS)
  return {
    hoop, a, b: lerp(a * 0.82, a * 0.5, smooth(t)),
    tilt: side * lerp(0.75, -0.35, smooth(t)),
    // 袋は、動く向きと反対へなびいたまま
    bag: { x: (-dx / len) * a * 1.6, y: (-dy / len) * a * 1.6 },
    hand: { x: target.x + side * (reach + lerp(60, -40, t)), y: height + 90 },
    bug: target, bugTilt: 0,
    alpha: 1 - smooth(clamp01((past - 0.45) / 0.55)), impact: null,
  }
}

/** 空振りの風のすじ。網が少し前に通った所（古い順） */
export const missTrail = (ms: number, scene: NetScene): Vec[] =>
  Array.from({ length: 46 }, (_, i) => missPose(Math.max(0, ms - (45 - i) * 4), scene).hoop)
