import { useEffect, useRef, useState } from 'react';
import { loadAudioUrl } from './obfuscatedAudio';
import { BGM_GAIN, routeBgm } from './bgmMixer';

// OpenTracks のライセンスに合わせ、変換・難読化した .dat を復号して再生する
const BGM_SRC = `${import.meta.env.BASE_URL}bgm.dat`;
const MUTE_KEY = 'pokopoko-sea-bgm-muted';

function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === 'true';
  } catch {
    return false;
  }
}

/** ごく短い無音の WAV を作る（BGM の読みこみ前にタップされたとき、音を出せる状態にしておくため） */
function makeSilentWavUrl(): string {
  const sr = 8000, n = 400;
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const w = (o: number, t: string) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, n * 2, true);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

export function useBgm() {
  const [muted, setMuted] = useState(loadMuted);
  // BGM がまだ鳴っていない（＝最初のタップ待ち）か。タイトルの「タップして はじめる」表示に使う
  const [waitingForTap, setWaitingForTap] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  if (!audioRef.current) {
    const audio = new Audio();
    audio.loop = true;
    // Web Audio につなげない環境むけの予備の音量（つなげたら routeBgm が 1 にする）
    audio.volume = BGM_GAIN;
    audio.muted = loadMuted();
    audioRef.current = audio;
  }

  // ブラウザは「画面を1回さわるまで音を出せない」ため、
  // ① BGM が読めたらすぐ再生を試す（許可されている環境ならホームですぐ流れる）
  // ② だめなら最初のタップで再生する。BGM の読みこみ前のタップでも、無音を鳴らして音を出せる状態にしておき、
  //    読みこめた瞬間に流す（iPhone は一度タップで再生した audio 要素なら、あとから再生できる）
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    let disposed = false;
    let bgmUrl: string | null = null;
    let unlocked = false;

    const onPlaying = () => {
      if (audio.src === bgmUrl) setWaitingForTap(false);
    };
    audio.addEventListener('playing', onPlaying);

    const stop = () => {
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
    };
    const playBgm = () => {
      if (!bgmUrl || disposed) return;
      if (audio.src !== bgmUrl) audio.src = bgmUrl;
      if (!audio.paused) return;
      audio.play().then(stop).catch(() => {});
    };
    function onGesture() {
      routeBgm(audio!);
      if (bgmUrl) { playBgm(); return; }
      if (unlocked) return;
      // まだ BGM が読めていない：無音を再生して、この audio 要素を「再生してよい」状態にしておく
      unlocked = true;
      audio!.src = makeSilentWavUrl();
      audio!.play().catch(() => { unlocked = false; });
    }

    window.addEventListener('pointerdown', onGesture);
    window.addEventListener('keydown', onGesture);

    loadAudioUrl(BGM_SRC)
      .then(src => {
        if (disposed) return;
        bgmUrl = src;
        playBgm();
      })
      .catch(() => {});

    return () => {
      disposed = true;
      stop();
      audio.removeEventListener('playing', onPlaying);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = muted;
  }, [muted]);

  const toggleMute = () => {
    setMuted(prev => {
      const next = !prev;
      try {
        localStorage.setItem(MUTE_KEY, String(next));
      } catch {
        // 保存に失敗しても再生制御は継続する
      }
      return next;
    });
  };

  return { muted, toggleMute, waitingForTap };
}
