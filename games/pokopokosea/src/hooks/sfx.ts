// 1文字ごとの効果音を、音声ファイルを使わずにブラウザで合成して鳴らす。
// AudioContext は最初のタップ（ユーザー操作）のときに作る（スマホは操作前に音を出せないため）。

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  ac: AudioContext,
  { type, from, to, start, dur, gain }: { type: OscillatorType; from: number; to: number; start: number; dur: number; gain: number },
) {
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + dur * 0.6);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

// 正解の音は、文字が進むごとにドレミの「ペンタトニック」で上がっていく
const PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

/** 正解：泡がはじける「ぽこっ」。step（何文字目か）で音が少しずつ高くなる */
export function playCorrect(step: number) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  const base = 523.25 * Math.pow(2, PENTATONIC[Math.min(step, PENTATONIC.length - 1)] / 12);
  tone(ac, { type: 'sine', from: base * 0.7, to: base, start: t, dur: 0.16, gain: 0.32 });
  tone(ac, { type: 'triangle', from: base * 1.5, to: base * 2, start: t + 0.03, dur: 0.14, gain: 0.12 });
}

/** まちがい：こわくない、やわらかい「ぷにゅ」 */
export function playWrong() {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  tone(ac, { type: 'triangle', from: 300, to: 190, start: t, dur: 0.2, gain: 0.22 });
  tone(ac, { type: 'sine', from: 240, to: 160, start: t + 0.08, dur: 0.18, gain: 0.14 });
}
