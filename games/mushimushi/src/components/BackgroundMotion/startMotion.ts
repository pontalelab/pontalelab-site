import type { MotionSettings } from '../../data/backgroundMotion'
import { coverCrop } from './coverCrop'
import { FRAGMENT, VERTEX } from './shader'

/** 1秒に描く回数。ゆっくりした動きなので、電池のため30回にとどめる */
const FRAME_MS = 1000 / 30
/** この時間より遅いコマが続く端末では、まず粗くし、それでも遅ければ止める */
const SLOW_MS = 55
const CHECK_FRAMES = 45
const SCALES = [1.25, 0.8]

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })

function build(gl: WebGLRenderingContext): WebGLProgram | null {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

function upload(gl: WebGLRenderingContext, unit: number, img: HTMLImageElement) {
  gl.activeTexture(gl.TEXTURE0 + unit)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img)
}

/**
 * canvas に動く背景を描き始める。返り値を呼ぶと止まる。
 * 動かせないときは canvas を見えないままにするので、下の止まった絵がそのまま見える。
 */
export function startMotion(
  canvas: HTMLCanvasElement,
  urls: { picture: string; mask: string },
  settings: MotionSettings,
  look: { focus: () => number; subscribe: (f: () => void) => () => void },
): () => void {
  let stopped = false
  let frame = 0
  let onResize = () => {}
  let unsubscribe = () => {}
  let gl: WebGLRenderingContext | null = null

  const stop = () => {
    if (stopped) return
    stopped = true
    cancelAnimationFrame(frame)
    window.removeEventListener('resize', onResize)
    unsubscribe()
    // 描く仕組みを片づけると canvas は黒くなるので、先にすぐ隠して、下の止まった絵を見せる
    canvas.style.opacity = '0'
    setTimeout(() => gl?.getExtension('WEBGL_lose_context')?.loseContext(), 200)
  }
  canvas.addEventListener('webglcontextlost', stop)

  Promise.all([loadImage(urls.picture), loadImage(urls.mask)]).then(([picture, mask]) => {
    if (stopped) return
    gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' })
    const program = gl && build(gl)
    if (!gl || !program) return stop()
    const g = gl
    g.useProgram(program)
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer())
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW)
    g.enableVertexAttribArray(g.getAttribLocation(program, 'p'))
    g.vertexAttribPointer(g.getAttribLocation(program, 'p'), 2, g.FLOAT, false, 0, 0)
    upload(g, 0, picture)
    upload(g, 1, mask)
    const at = (name: string) => g.getUniformLocation(program, name)
    g.uniform1i(at('picture'), 0)
    g.uniform1i(at('mask'), 1)
    for (const [name, value] of Object.entries(settings)) {
      if (typeof value === 'number') g.uniform1f(at(name), value)
      else if (value.length === 2) g.uniform2f(at(name), value[0], value[1])
      else g.uniform3f(at(name), value[0], value[1], value[2])
    }
    const focusX = at('focusX')
    const time = at('t')
    const crop = at('crop')

    let level = 0
    onResize = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      const scale = Math.min(SCALES[level], window.devicePixelRatio || 1)
      canvas.width = Math.max(1, Math.round(w * scale))
      canvas.height = Math.max(1, Math.round(h * scale))
      g.viewport(0, 0, canvas.width, canvas.height)
      g.uniform2f(crop, ...coverCrop(w, h, picture.naturalWidth, picture.naturalHeight))
      // 大きさを変えると絵が消えて黒くなるので、すぐ描き直す
      draw()
    }
    let seconds = 0
    const draw = () => {
      g.uniform1f(time, seconds)
      g.uniform1f(focusX, look.focus())
      g.drawArrays(g.TRIANGLES, 0, 3)
    }
    onResize()
    window.addEventListener('resize', onResize)
    // 見回している間は、虫や下の絵とずれないように、動くたびにすぐ描く
    unsubscribe = look.subscribe(draw)

    let last = 0
    let frames = 0
    let spent = 0
    const tick = (now: number) => {
      if (stopped) return
      frame = requestAnimationFrame(tick)
      const gap = now - last
      if (gap < FRAME_MS - 4) return
      last = now
      // 画面を離れていた間は進めない（戻ったときに飛ばないように）
      const away = gap > 500
      seconds += away ? 0 : gap / 1000
      draw()
      canvas.style.opacity = '1'

      if (away) return
      spent += gap
      if (++frames < CHECK_FRAMES) return
      if (spent / frames > SLOW_MS) {
        level += 1
        if (level >= SCALES.length) return stop()
        onResize()
      }
      frames = 0
      spent = 0
    }
    frame = requestAnimationFrame(tick)
  }).catch(stop)

  return stop
}
