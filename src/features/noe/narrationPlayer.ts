/**
 * Toca os arquivos de narração, um depois do outro. A voz do aparelho
 * (speechSynthesis) é só o plano B, quando um arquivo falha.
 */
import type { NarrationLine } from '../../content/noe';
import { useSoundStore } from '../../stores/soundStore';
import { getAudioContext } from './audioContext';

// Um elemento só: no iPhone, o que já tocou num toque pode tocar de novo.
const audio = typeof Audio === 'undefined' ? undefined : new Audio();
const synth =
  typeof window !== 'undefined' && 'speechSynthesis' in window
    ? window.speechSynthesis
    : undefined;

// 0,05 s de silêncio em WAV.
const SILENCE =
  'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACA' +
  'gICA'.repeat(132) +
  'gIA=';

// Cada stop() ou play() invalida o que estava em andamento.
let generation = 0;
let objectUrl: string | undefined;

// Para a tela saber qual trecho está tocando.
let current: string | null = null;
const listeners = new Set<() => void>();

function setCurrent(value: string | null): void {
  if (current === value) return;
  current = value;
  listeners.forEach((notify) => notify());
}

export const narratingId = (): string | null => current;

export function onNarrationChange(notify: () => void): () => void {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

export function unlockAudio(): void {
  // O contexto da música e dos bichos também precisa de um toque.
  getAudioContext();
  if (!audio) return;
  audio.src = SILENCE;
  audio.play().catch(() => {});
}

export function stopNarration(): void {
  generation += 1;
  setCurrent(null);
  audio?.pause();
  synth?.cancel();
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = undefined;
}

// Nada toca com a tela bloqueada ou em outro app.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopNarration();
  });
}

/** `onSilent`: nem o arquivo nem uma voz em português. */
export async function playNarration(
  lines: NarrationLine[],
  onSilent: () => void,
): Promise<void> {
  stopNarration();
  // Desligada pelo adulto: nem arquivo, nem a voz do aparelho, nem aviso.
  if (!useSoundStore.getState().narration) return;
  const mine = generation;

  for (const [index, line] of lines.entries()) {
    setCurrent(line.id);
    try {
      // Baixar inteiro e tocar o blob: o cache offline não atende pedidos
      // parciais (Range), que o Safari faz para áudio.
      const response = await fetch(
        `${import.meta.env.BASE_URL}audio/noe/${line.id}.mp3`,
      );
      if (!response.ok) throw new Error(`Áudio ${line.id}: ${response.status}`);
      const blob = await response.blob();
      if (mine !== generation) return;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      objectUrl = URL.createObjectURL(blob);
      await playToEnd(objectUrl);
      if (mine !== generation) return;
    } catch (error) {
      if (mine !== generation) return;
      // O navegador exige um toque antes: "Ouvir de novo" resolve.
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        setCurrent(null);
        return;
      }
      console.warn(error);
      const rest = lines.slice(index).map((item) => item.text);
      if (!speak(rest.join(' '))) {
        setCurrent(null);
        onSilent();
      }
      return;
    }
  }
  setCurrent(null);
}

/** Se stopNarration() pausar o áudio, a promessa fica sem resposta, e tudo bem. */
function playToEnd(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const player = audio!;
    player.onended = () => resolve();
    player.onerror = () => reject(new Error('Áudio não pôde ser lido'));
    player.src = url;
    player.play().catch(reject);
  });
}

function speak(text: string): boolean {
  if (!synth) return false;
  const all = synth.getVoices();
  const ptBr = all.filter(
    (voice) => voice.lang.replace('_', '-').toLowerCase() === 'pt-br',
  );
  // Lista sem pt-BR: não lê com sotaque de outra língua.
  if (all.length > 0 && ptBr.length === 0) return false;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'pt-BR';
  utterance.voice = ptBr.find((voice) => voice.localService) ?? ptBr[0] ?? null;
  utterance.rate = 0.9;
  const mine = generation;
  utterance.onend = utterance.onerror = () => {
    if (mine === generation) setCurrent(null);
  };
  synth.speak(utterance);
  return true;
}
