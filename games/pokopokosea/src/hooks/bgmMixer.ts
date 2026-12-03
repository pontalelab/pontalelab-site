import { getAudioContext } from './sfx';

// BGM の音量。iPhone の Safari は audio.volume を無視して いつも最大音量で鳴らすため、
// Web Audio の GainNode を通して音量を下げる（こちらは iPhone でも効く）。
export const BGM_GAIN = 0.12;
// 声や「みつけた！」が鳴っているあいだ、BGM をここまで下げる
const DUCK_RATIO = 0.35;

let gain: GainNode | null = null;
let connected: HTMLAudioElement | null = null;
let restoreTimer: number | undefined;

/**
 * BGM の audio 要素を GainNode につなぐ。ユーザー操作の中で呼ぶ（AudioContext を動かせるタイミング）。
 * つなげなかったときは false を返し、呼び出し側は audio.volume で代用する。
 */
export function routeBgm(audio: HTMLAudioElement): boolean {
  if (connected === audio) return true;
  const ac = getAudioContext();
  if (!ac || connected) return false;
  try {
    const src = ac.createMediaElementSource(audio);
    gain = ac.createGain();
    gain.gain.value = BGM_GAIN;
    src.connect(gain).connect(ac.destination);
    audio.volume = 1; // 音量は GainNode で決める
    connected = audio;
    return true;
  } catch {
    return false;
  }
}

/** 声などを鳴らすあいだ、BGM を一時的に小さくする（ms ミリ秒後に元に戻す） */
export function duckBgm(ms: number) {
  const ac = getAudioContext();
  if (!gain || !ac) return;
  const now = ac.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setTargetAtTime(BGM_GAIN * DUCK_RATIO, now, 0.05);
  window.clearTimeout(restoreTimer);
  restoreTimer = window.setTimeout(() => {
    if (!gain) return;
    const t = ac.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setTargetAtTime(BGM_GAIN, t, 0.35);
  }, ms);
}
