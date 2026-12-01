// ブラウザの読み上げ機能（音声合成）で、ひらがなや魚の名前を読み上げる。
// 音声ファイルを用意しなくても、どの文字でも声が出せる。
// 読み上げに対応していない環境では、何もしない（エラーにもしない）。

let jaVoice: SpeechSynthesisVoice | null = null;

function pickJapaneseVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const voices = window.speechSynthesis.getVoices();
  jaVoice = voices.find(v => v.lang === 'ja-JP') ?? voices.find(v => v.lang.startsWith('ja')) ?? null;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  pickJapaneseVoice();
  // 声の一覧は後から読み込まれる端末があるので、届いたら選び直す
  window.speechSynthesis.addEventListener?.('voiceschanged', pickJapaneseVoice);
}

/** text を読み上げる。前の読み上げが残っていれば止めてから話す */
export function speak(text: string, opts: { rate?: number } = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    if (jaVoice) u.voice = jaVoice;
    u.rate = opts.rate ?? 0.9;   // 子ども向けに少しゆっくり
    u.pitch = 1.15;              // 少し明るい声に
    synth.speak(u);
  } catch {
    // 読み上げできない環境では何もしない
  }
}
