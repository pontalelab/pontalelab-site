import { getReadyAudioUrl, loadAudioUrl } from './obfuscatedAudio'

const BASE_URL = import.meta.env.BASE_URL
// VSQ plus+ の規約（オリジナル状態での再配信禁止）に合わせ、変換・難読化した .dat を復号して再生する
const bgmUrl = (bgmId: string) => `${BASE_URL}bgm/${bgmId}.dat`
const BGM_VOLUME = 0.6
const FADE_STEPS = 25
const FADE_MS = 40  // 25 steps × 40ms = 1s fade

class BgmAudioSystem {
  private current: HTMLAudioElement | null = null
  private currentBgmId = ''
  // 再生を試みたがブラウザに止められた（読み込みが操作に間に合わなかった等）状態。次のタップで再試行する
  private pendingPlay = false
  initialized = false

  init(): void {
    if (this.initialized) return
    this.initialized = true
    document.addEventListener('pointerdown', () => {
      if (this.pendingPlay && !document.hidden) this._tryPlay()
    })
    if (this.currentBgmId) this._play(this.currentBgmId)
  }

  setBgm(bgmId: string): void {
    // Same BGM already playing → skip
    if (bgmId === this.currentBgmId && this.current && !this.current.paused) return
    this.currentBgmId = bgmId
    loadAudioUrl(bgmUrl(bgmId)).catch(() => {}) // 先読み
    if (!this.initialized) return
    this._play(bgmId)
  }

  private _play(bgmId: string): void {
    const prev = this.current
    if (prev) this._fadeOut(prev)

    const audio = new Audio()
    audio.loop = true
    audio.volume = 0
    this.current = audio
    const url = bgmUrl(bgmId)
    const readyUrl = getReadyAudioUrl(url)
    if (readyUrl) {
      audio.src = readyUrl
      this._tryPlay()
    } else {
      this.pendingPlay = true
      loadAudioUrl(url)
        .then((src) => {
          if (this.current !== audio) return
          audio.src = src
          if (this.pendingPlay && !document.hidden) this._tryPlay()
        })
        .catch(() => {})
    }
    this._fadeIn(audio)
  }

  private _tryPlay(): void {
    const audio = this.current
    if (!audio || !audio.src) return
    this.pendingPlay = true
    audio
      .play()
      .then(() => {
        if (this.current === audio) this.pendingPlay = false
      })
      .catch(() => {})
  }

  private _fadeOut(audio: HTMLAudioElement): void {
    const startVol = audio.volume
    let step = 0
    const timer = setInterval(() => {
      step++
      audio.volume = Math.max(0, startVol * (1 - step / FADE_STEPS))
      if (step >= FADE_STEPS) {
        clearInterval(timer)
        audio.pause()
      }
    }, FADE_MS)
  }

  private _fadeIn(audio: HTMLAudioElement): void {
    let step = 0
    const timer = setInterval(() => {
      step++
      audio.volume = Math.min(BGM_VOLUME, BGM_VOLUME * (step / FADE_STEPS))
      if (step >= FADE_STEPS) clearInterval(timer)
    }, FADE_MS)
  }

  suspend(): void {
    this.pendingPlay = false
    this.current?.pause()
  }

  resume(): void {
    if (this.current && this.current.paused) this._tryPlay()
  }
}

export const audioSystem = new BgmAudioSystem()
