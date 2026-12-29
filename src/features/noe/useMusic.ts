import { useEffect, useSyncExternalStore } from 'react';
import { useSoundStore } from '../../stores/soundStore';
import {
  duckMusic,
  musicPlaying,
  onMusicChange,
  startMusic,
  stopMusic,
} from './music';
import { narratingId, onNarrationChange } from './narrationPlayer';

function onVisibility(notify: () => void): () => void {
  document.addEventListener('visibilitychange', notify);
  return () => document.removeEventListener('visibilitychange', notify);
}

/**
 * Toca a música enquanto `wanted`, com a chave ligada e o app à vista. Devolve
 * se ela está tocando.
 */
export function useMusic(wanted: boolean): boolean {
  const enabled = useSoundStore((state) => state.music);
  const visible = useSyncExternalStore(onVisibility, () => !document.hidden);
  const narrating = useSyncExternalStore(onNarrationChange, narratingId);
  const on = wanted && enabled && visible;

  useEffect(() => {
    duckMusic(narrating !== null);
  }, [narrating]);

  useEffect(() => {
    if (!on) return;
    // Calculada só agora, e depois de a tela ser desenhada.
    const timer = setTimeout(startMusic);
    return () => {
      clearTimeout(timer);
      stopMusic();
    };
  }, [on]);

  return useSyncExternalStore(onMusicChange, musicPlaying);
}
