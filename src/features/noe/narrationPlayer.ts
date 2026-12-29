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

// Para a tela saber qual trecho está tocando e se está pausado.
let current: string | null = null;
let paused = false;
// O que "Tocar" precisa fazer para seguir de onde parou.
let onResume: (() => void) | undefined;
// Interrompe a fala da voz do aparelho, que não sabe pausar.
let interrupt: (() => void) | undefined;
const listeners = new Set<() => void>();

const notifyAll = () => listeners.forEach((notify) => notify());

function setCurrent(value: string | null): void {
  if (current === value) return;
  current = value;
  notifyAll();
}

function setPaused(value: boolean): void {
  if (paused === value) return;
  paused = value;
  notifyAll();
}

export const narratingId = (): string | null => current;
export const narrationPaused = (): boolean => paused;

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
  onResume = undefined;
  interrupt = undefined;
  setPaused(false);
  setCurrent(null);
  audio?.pause();
  synth?.cancel();
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = undefined;
}

/** Pausa na posição atual, até resumeNarration(). */
export function pauseNarration(): void {
  if (current === null || paused) return;
  setPaused(true);
  audio?.pause();
  interrupt?.();
}

export function resumeNarration(): void {
  if (!paused) return;
  setPaused(false);
  onResume?.();
}

// Nada toca com a tela bloqueada ou em outro app; volta só com "Tocar".
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseNarration();
  });
}

/** Espera o "Tocar", se estiver pausado, antes de começar outro som. */
async function whilePaused(): Promise<void> {
  while (paused) {
    await new Promise<void>((resolve) => (onResume = resolve));
  }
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
  // Pedida com o app escondido (um temporizador): espera o "Tocar".
  if (typeof document !== 'undefined' && document.hidden) setPaused(true);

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
      await whilePaused();
      if (mine !== generation) return;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      objectUrl = URL.createObjectURL(blob);
      await playToEnd(objectUrl);
      if (mine !== generation) return;
    } catch (error) {
      if (mine !== generation) return;
      // O navegador exige um toque antes: "Ouvir de novo" resolve.
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        setPaused(false);
        setCurrent(null);
        return;
      }
      console.warn(error);
      const spoken = await readAloud(lines.slice(index), mine);
      if (mine !== generation) return;
      if (!spoken) onSilent();
      break;
    }
  }
  setPaused(false);
  setCurrent(null);
}

/** Se stopNarration() pausar o áudio, a promessa fica sem resposta, e tudo bem. */
function playToEnd(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const player = audio!;
    const start = () =>
      player.play().catch((error: DOMException) => {
        // Pausado antes de começar: não é falha, "Tocar" chama de novo.
        if (error.name !== 'AbortError') reject(error);
      });
    player.onended = () => resolve();
    player.onerror = () => reject(new Error('Áudio não pôde ser lido'));
    player.src = url;
    // Terminado entre a pausa e o "Tocar", play() voltaria ao começo.
    onResume = () => {
      if (!player.ended) void start();
    };
    void start();
  });
}

/** Lê os trechos com a voz do aparelho. false: não há voz, ou ela falhou. */
async function readAloud(
  lines: NarrationLine[],
  mine: number,
): Promise<boolean> {
  for (const line of lines) {
    let outcome: Spoken;
    do {
      await whilePaused();
      if (mine !== generation) return true;
      setCurrent(line.id);
      outcome = await speak(line.text);
      if (mine !== generation) return true;
      // Pausado no meio: o trecho é lido de novo.
    } while (outcome === 'interrupted');
    if (outcome === 'failed') return false;
  }
  return true;
}

type Spoken = 'done' | 'failed' | 'interrupted';

function speak(text: string): Promise<Spoken> {
  if (!synth) return Promise.resolve('failed');
  const all = synth.getVoices();
  const ptBr = all.filter(
    (voice) => voice.lang.replace('_', '-').toLowerCase() === 'pt-br',
  );
  // Lista sem pt-BR: não lê com sotaque de outra língua.
  if (all.length > 0 && ptBr.length === 0) return Promise.resolve('failed');
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'pt-BR';
  utterance.voice = ptBr.find((voice) => voice.localService) ?? ptBr[0] ?? null;
  utterance.rate = 0.9;
  return new Promise((resolve) => {
    utterance.onend = () => resolve('done');
    utterance.onerror = () => resolve('failed');
    // speechSynthesis.pause() não é confiável no Android: cancela. A resposta
    // vem antes do evento de cancelamento, que então não conta.
    interrupt = () => {
      resolve('interrupted');
      synth.cancel();
    };
    synth.speak(utterance);
  });
}
