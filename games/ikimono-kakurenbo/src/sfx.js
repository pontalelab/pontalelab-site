// 効果音（WebAudio で合成。音声ファイル不要）
let ac;
const SEQ = {
  tap: { wave: 'sine', vol: 0.16, notes: [[740, 0]] },
  pop: { wave: 'sine', vol: 0.18, notes: [[660, 0], [990, 0.07]] },
  found: { wave: 'triangle', vol: 0.22, notes: [[784, 0], [988, 0.08], [1175, 0.16], [1568, 0.26]] },
  dup: { wave: 'sine', vol: 0.14, notes: [[523, 0], [440, 0.1]] },
  clear: { wave: 'square', vol: 0.07, notes: [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36], [784, 0.52], [1047, 0.64]] },
};

/** iOS はユーザー操作中に AudioContext を作る必要があるので、最初のタップで呼ぶ */
export function unlockAudio() {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
  } catch {}
}

/** @param {'tap'|'pop'|'found'|'dup'|'clear'} type */
export function sfx(type) {
  const s = SEQ[type];
  if (!s) return;
  try {
    unlockAudio();
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = s.wave; o.connect(g); g.connect(ac.destination);
    s.notes.forEach(([f, d]) => o.frequency.setValueAtTime(f, t + d));
    const end = t + s.notes[s.notes.length - 1][1] + 0.18;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(s.vol, t + 0.01);
    g.gain.setValueAtTime(s.vol, end - 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    o.start(t); o.stop(end + 0.02);
  } catch {}
}
