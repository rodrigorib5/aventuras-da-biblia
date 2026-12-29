import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import type { NarrationLine } from '../../content/episode';
import { useSoundStore } from '../../stores/soundStore';
import {
  narratingId,
  narrationPaused,
  onNarrationChange,
  pauseNarration,
  playNarration,
  resumeNarration,
  stopNarration,
} from './narrationPlayer';

/** Narração da cena; o áudio para quando o componente sai. */
export function useNarration() {
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => stopNarration, []);
  const current = useSyncExternalStore(onNarrationChange, narratingId);
  const paused = useSyncExternalStore(onNarrationChange, narrationPaused);
  const enabled = useSoundStore((state) => state.narration);

  const play = useCallback(
    (lines: NarrationLine[]) =>
      playNarration(lines, () => setUnavailable(true)),
    [],
  );

  return {
    play,
    stop: stopNarration,
    pause: pauseNarration,
    resume: resumeNarration,
    /** Há uma fala em andamento, tocando ou pausada. */
    playing: current !== null,
    paused,
    enabled,
    current,
    unavailable: enabled && unavailable,
  };
}

export type Narration = ReturnType<typeof useNarration>;
