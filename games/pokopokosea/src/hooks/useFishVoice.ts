import { useEffect } from 'react';
import type { Fish } from '../types';

const VOICE_DELAY_MS = 600;

/**
 * 名前の表示からワンテンポ遅れて、その魚の名前を呼ぶボイスを再生する。
 * 用意された音声ファイル（voice-<id>.wav）だけを使い、ない魚は何も鳴らさない。
 */
export function useFishVoice(fish: Fish) {
  useEffect(() => {
    const audio = new Audio(`${import.meta.env.BASE_URL}voice-${fish.id}.wav`);
    const timer = setTimeout(() => {
      audio.play().catch(() => {});
    }, VOICE_DELAY_MS);

    return () => {
      clearTimeout(timer);
      audio.pause();
    };
  }, [fish.id]);
}
