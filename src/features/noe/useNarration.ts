import { useCallback, useEffect, useState } from 'react';
import type { NarrationLine } from '../../content/noe';
import { playNarration, stopNarration } from './narrationPlayer';

/** Narração da cena; o áudio para quando o componente sai. */
export function useNarration() {
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => stopNarration, []);

  const play = useCallback((lines: NarrationLine[]) => {
    void playNarration(lines, () => setUnavailable(true));
  }, []);

  return { play, stop: stopNarration, unavailable };
}
