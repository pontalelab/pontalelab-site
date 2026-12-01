import { useEffect } from 'react';
import type { Fish } from '../types';
import { speak } from './speech';

const VOICE_DELAY_MS = 600;

/** 名前の表示からワンテンポ遅れて、その魚の名前を呼ぶボイスを再生する */
export function useFishVoice(fish: Fish) {
  useEffect(() => {
    const audio = new Audio(`${import.meta.env.BASE_URL}voice-${fish.id}.wav`);
    // 声のファイルがない魚（レア深海魚など）は、同じタイミングで読み上げで名前を呼ぶ
    let missing = false;
    audio.addEventListener('error', () => { missing = true; });
    const timer = setTimeout(() => {
      if (missing) {
        speak(fish.name, { rate: 0.85 });
        return;
      }
      audio.play().catch(() => {
        if (missing) speak(fish.name, { rate: 0.85 });
      });
    }, VOICE_DELAY_MS);

    return () => {
      clearTimeout(timer);
      audio.pause();
    };
  }, [fish.id]);
}
