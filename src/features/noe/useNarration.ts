import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import type { NarrationLine } from '../../content/noe';
import { useSoundStore } from '../../stores/soundStore';
import {
  narratingId,
  onNarrationChange,
  playNarration,
  stopNarration,
} from './narrationPlayer';

/** Narração da cena; o áudio para quando o componente sai. */
export function useNarration() {
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => stopNarration, []);
  const current = useSyncExternalStore(onNarrationChange, narratingId);

  const play = useCallback((lines: NarrationLine[]) => {
    void playNarration(lines, () => setUnavailable(true));
  }, []);

  const playing = current !== null;
  const enabled = useSoundStore((state) => state.narration);

  return {
    play,
    stop: stopNarration,
    playing,
    current,
    enabled,
    unavailable: enabled && unavailable,
  };
}
