import { useRef } from 'react';
import { duckBgm } from './bgmMixer';

export function useSoundEffect(src: string) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  if (!audioRef.current) {
    audioRef.current = new Audio(src);
  }

  return () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    duckBgm(1200);
    audio.play().catch(() => {});
  };
}
