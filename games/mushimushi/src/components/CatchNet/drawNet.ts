import type { NetPose, Vec } from '../../systems/netMotion'

const RIBS = 34
const RINGS = 13
const TAU = Math.PI * 2

/** 袋の太さ（0=輪のところ、1=先） */
const bagWidth = (s: number) => (1 - s ** 1.75) ** 0.7
/** 布のしわ。先へ行くほど、でこぼこになる */
const fold = (theta: number, s: number) =>
  1 + 0.11 * Math.sin(s * Math.PI * 0.8) * Math.sin(theta * 5 + 0.8) + 0.05 * s * Math.sin(theta * 2 - 1)

/** 袋の表面の点。theta は輪のまわり、s は輪から先への割合 */
function surface(pose: NetPose, theta: number, s: number): Vec {
  const r = bagWidth(s) * fold(theta, s)
  // 袋の先は、重みで少し横へたおれる
  const droop = 0.16 * s * s
  const u = pose.a * r * Math.cos(theta)
  const v = pose.b * r * Math.sin(theta)
  const cos = Math.cos(pose.tilt)
  const sin = Math.sin(pose.tilt)
  return {
    x: pose.hoop.x + pose.bag.x * s - pose.bag.y * droop + u * cos - v * sin,
    y: pose.hoop.y + pose.bag.y * s + pose.bag.x * droop + u * sin + v * cos,
  }
}

/** 点を囲む外側の線（袋の輪かく） */
function hull(points: Vec[]): Vec[] {
  const p = [...points].sort((m, n) => m.x - n.x || m.y - n.y)
  const half = (list: Vec[]) => {
    const out: Vec[] = []
    for (const q of list) {
      while (out.length > 1) {
        const [m, n] = out.slice(-2)
        if ((n.x - m.x) * (q.y - m.y) - (n.y - m.y) * (q.x - m.x) > 0) break
        out.pop()
      }
      out.push(q)
    }
    return out.slice(0, -1)
  }
  return [...half(p), ...half(p.reverse())]
}

function trace(ctx: CanvasRenderingContext2D, points: Vec[], close = false) {
  ctx.beginPath()
  points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)))
  if (close) ctx.closePath()
}

const steps = (n: number) => Array.from({ length: n + 1 }, (_, i) => i / n)

/** 網目。front=手前側、!front=奥側 */
function drawMesh(ctx: CanvasRenderingContext2D, pose: NetPose, front: boolean) {
  const thread = front ? 'rgba(255,255,255,0.42)' : 'rgba(225,238,235,0.2)'
  const start = front ? 0 : Math.PI
  for (let i = 0; i <= RIBS / 2; i++) {
    const theta = start + (i / (RIBS / 2)) * Math.PI
    trace(ctx, steps(14).map((s) => surface(pose, theta, s)))
    // ところどころ太くして、布の折り目に見せる
    const crease = front && i % 4 === 1
    ctx.strokeStyle = crease ? 'rgba(255,255,255,0.6)' : thread
    ctx.lineWidth = crease ? 1.5 : 0.55
    ctx.stroke()
  }
  ctx.strokeStyle = thread
  ctx.lineWidth = 0.55
  for (let k = 1; k <= RINGS; k++) {
    trace(ctx, steps(26).map((q) => surface(pose, start + q * Math.PI, (k / (RINGS + 0.6)) ** 0.9)))
    ctx.stroke()
  }
}

/** 輪（竹の色に光のすじ） */
function drawHoop(ctx: CanvasRenderingContext2D, pose: NetPose, front: boolean) {
  const from = front ? 0 : Math.PI
  ctx.lineCap = 'butt' // 手前と奥の継ぎ目を目立たせない
  const arc = (w: number, color: string, dy = 0) => {
    ctx.beginPath()
    ctx.ellipse(pose.hoop.x, pose.hoop.y + dy, pose.a, pose.b, pose.tilt, from, from + Math.PI)
    ctx.lineWidth = w
    ctx.strokeStyle = color
    ctx.stroke()
  }
  arc(front ? 6.4 : 6, 'rgba(52,32,12,0.9)')
  arc(front ? 4.6 : 4.2, front ? '#c98f3d' : '#9a6a2b')
  arc(1.4, 'rgba(255,233,178,0.85)', -1)
  ctx.lineCap = 'round'
}

/** 竹の柄。輪のふちから画面の外の手元へ */
function drawHandle(ctx: CanvasRenderingContext2D, pose: NetPose) {
  const angle = Math.atan2(pose.hand.y - pose.hoop.y, pose.hand.x - pose.hoop.x)
  const local = angle - pose.tilt
  const r = (pose.a * pose.b) / Math.hypot(pose.b * Math.cos(local), pose.a * Math.sin(local))
  const length = Math.hypot(pose.hand.x - pose.hoop.x, pose.hand.y - pose.hoop.y)
  ctx.save()
  ctx.translate(pose.hoop.x, pose.hoop.y)
  ctx.rotate(angle)
  const thin = 3.6
  const thick = 7
  const shape = () => {
    ctx.beginPath()
    ctx.moveTo(r - 3, -thin)
    ctx.lineTo(length, -thick)
    ctx.lineTo(length, thick)
    ctx.lineTo(r - 3, thin)
    ctx.closePath()
  }
  const shade = ctx.createLinearGradient(0, -thick, 0, thick)
  shade.addColorStop(0, '#8a5c22')
  shade.addColorStop(0.3, '#f0cd85')
  shade.addColorStop(0.55, '#cf9a4a')
  shade.addColorStop(1, '#6f4716')
  ctx.shadowColor = 'rgba(0,0,0,0.35)'
  ctx.shadowBlur = 8
  ctx.shadowOffsetY = 4
  shape()
  ctx.fillStyle = shade
  ctx.fill()
  ctx.shadowColor = 'transparent'
  ctx.lineWidth = 1.2
  ctx.strokeStyle = 'rgba(52,32,12,0.85)'
  ctx.stroke()
  // 竹のふし
  for (let x = r + 62; x < length; x += 74) {
    const w = thin + ((thick - thin) * (x - r)) / (length - r) + 0.9
    ctx.fillStyle = 'rgba(84,52,16,0.9)'
    ctx.fillRect(x, -w, 2.2, w * 2)
    ctx.fillStyle = 'rgba(255,236,190,0.75)'
    ctx.fillRect(x + 2.2, -w, 1.4, w * 2)
  }
  // 輪との継ぎ目の金具
  ctx.fillStyle = '#5d6a6c'
  ctx.fillRect(r - 4, -thin - 1.6, 17, thin * 2 + 3.2)
  ctx.fillStyle = 'rgba(235,245,245,0.75)'
  ctx.fillRect(r - 4, -thin + 0.4, 17, 1.8)
  ctx.restore()
}

/** かぶせた瞬間の、光の輪と飛び散る粒 */
function drawImpact(ctx: CanvasRenderingContext2D, pose: NetPose, t: number) {
  const out = 1 - (1 - t) ** 3
  ctx.globalAlpha = pose.alpha * (1 - t) * 0.8
  ctx.beginPath()
  ctx.ellipse(pose.hoop.x, pose.hoop.y, pose.a * (1 + 0.5 * out), pose.b * (1 + 0.6 * out), 0, 0, TAU)
  ctx.lineWidth = 3.5 * (1 - t) + 0.5
  ctx.strokeStyle = 'rgba(255,246,208,0.9)'
  ctx.stroke()
  for (let i = 0; i < 11; i++) {
    const angle = Math.PI + ((i + 0.5) / 11) * Math.PI
    const far = pose.a * (1 + (0.45 + 0.28 * ((i * 7) % 5) / 4) * out)
    const x = pose.hoop.x + Math.cos(angle) * far
    const y = pose.hoop.y + Math.sin(angle) * far * 0.75 + 34 * t * t
    ctx.beginPath()
    ctx.arc(x, y, (i % 3 ? 2 : 3.2) * (1 - t * 0.6), 0, TAU)
    ctx.fillStyle = i % 2 ? '#fff6d0' : '#ffd66b'
    ctx.fill()
  }
  ctx.globalAlpha = pose.alpha
}

export type BugLook = { img: HTMLImageElement; size: number; flip: boolean; /** 絵の傾き（ラジアン） */ tilt: number }

function drawBug(ctx: CanvasRenderingContext2D, pose: NetPose, look: BugLook) {
  const { img, size, flip, tilt } = look
  if (!img.naturalWidth) return
  const h = size
  const w = (size * img.naturalWidth) / img.naturalHeight
  ctx.save()
  ctx.translate(pose.bug.x, pose.bug.y)
  ctx.rotate(pose.bugTilt + tilt)
  if (flip) ctx.scale(-1, 1)
  ctx.shadowColor = 'rgba(18,44,6,0.8)'
  ctx.shadowBlur = 3
  ctx.drawImage(img, -w / 2, -h / 2, w, h)
  ctx.restore()
}

/** 空振りの風のすじ。先へ行くほど太く、こくなる。side は振る側（網の外まわりにすじを出す） */
export function drawSwish(ctx: CanvasRenderingContext2D, trail: Vec[], radius: number, side: number, alpha: number) {
  const last = trail.length - 1
  for (const [offset, strength] of [[0.05, 0.5], [0.45, 0.75], [0.85, 0.5]]) {
    const edge = (sign: number) => trail.map((p, i) => {
      const a = trail[Math.max(0, i - 1)]
      const b = trail[Math.min(last, i + 1)]
      const len = Math.hypot(b.x - a.x, b.y - a.y) || 1
      const out = radius * offset * side + sign * 2.4 * (i / last)
      return { x: p.x - ((b.y - a.y) / len) * out, y: p.y + ((b.x - a.x) / len) * out }
    })
    const color = ctx.createLinearGradient(trail[0].x, trail[0].y, trail[last].x, trail[last].y)
    color.addColorStop(0, 'rgba(255,255,255,0)')
    color.addColorStop(1, `rgba(255,255,255,${(alpha * strength).toFixed(3)})`)
    trace(ctx, [...edge(1), ...edge(-1).reverse()], true)
    ctx.fillStyle = color
    ctx.fill()
  }
}

/** 奥の網 → 虫 → 手前の網 の順に重ねて、虫が網の中にいるように見せる */
export function drawNet(ctx: CanvasRenderingContext2D, pose: NetPose, look: BugLook | null) {
  const caught = pose.impact !== null || pose.alpha < 1
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  if (look && !caught) drawBug(ctx, pose, look)
  ctx.globalAlpha = pose.alpha

  const points = steps(10).flatMap((s) => steps(30).map((q) => surface(pose, q * TAU, s)))
  const outline = hull(points)
  const tip = surface(pose, 0, 1)
  const cloth = ctx.createLinearGradient(tip.x, tip.y, pose.hoop.x, pose.hoop.y)
  cloth.addColorStop(0, 'rgba(255,255,255,0.46)')
  cloth.addColorStop(1, 'rgba(226,242,238,0.16)')
  trace(ctx, outline, true)
  ctx.fillStyle = cloth
  ctx.fill()
  drawMesh(ctx, pose, false)
  drawHoop(ctx, pose, false)

  if (look && caught) {
    ctx.globalAlpha = 1
    drawBug(ctx, pose, look)
    ctx.globalAlpha = pose.alpha
  }

  drawMesh(ctx, pose, true)
  trace(ctx, outline, true)
  ctx.lineWidth = 1.1
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'
  ctx.stroke()
  drawHandle(ctx, pose)
  drawHoop(ctx, pose, true)
  if (pose.impact !== null && pose.impact < 1) drawImpact(ctx, pose, pose.impact)
  ctx.globalAlpha = 1
}
