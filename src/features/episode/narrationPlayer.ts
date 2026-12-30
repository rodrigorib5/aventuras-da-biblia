/**
 * Toca os arquivos de narração, um depois do outro. A voz do aparelho
 * (speechSynthesis) é só o plano B, quando um arquivo falha, e só com uma voz
 * do próprio aparelho.
 */
import type { NarrationLine } from '../../content/episode';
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
  if (!objectUrl) return;
  // O elemento larga o arquivo antes: revogar a URL com ele ainda lendo vira um
  // erro de rede no console.
  if (audio?.src === objectUrl) {
    audio.removeAttribute('src');
    audio.load();
  }
  URL.revokeObjectURL(objectUrl);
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

/**
 * `onSilent`: nem o arquivo nem uma voz em português no aparelho. Devolve true
 * quando tudo foi dito até o fim, sem outra fala nem saída no meio.
 */
export async function playNarration(
  lines: NarrationLine[],
  onSilent: () => void,
): Promise<boolean> {
  stopNarration();
  // Desligada pelo adulto: nem arquivo, nem a voz do aparelho, nem aviso.
  if (!useSoundStore.getState().narration) return false;
  const mine = generation;
  // Pedida com o app escondido (um temporizador): espera o "Tocar".
  if (typeof document !== 'undefined' && document.hidden) setPaused(true);

  let ended = true;
  for (const [index, line] of lines.entries()) {
    setCurrent(line.id);
    try {
      // Baixar inteiro e tocar o blob: o cache offline não atende pedidos
      // parciais (Range), que o Safari faz para áudio.
      const response = await fetch(
        `${import.meta.env.BASE_URL}audio/${line.folder ?? 'noe'}/${line.id}.mp3`,
      );
      if (!response.ok) throw new Error(`Áudio ${line.id}: ${response.status}`);
      const blob = await response.blob();
      await whilePaused();
      if (mine !== generation) return false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      objectUrl = URL.createObjectURL(blob);
      await playToEnd(objectUrl);
      if (mine !== generation) return false;
    } catch (error) {
      if (mine !== generation) return false;
      // O navegador exige um toque antes: "Ouvir de novo" resolve.
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        setPaused(false);
        setCurrent(null);
        return false;
      }
      console.warn(error);
      const spoken = await readAloud(lines.slice(index), mine);
      if (mine !== generation) return false;
      if (!spoken) {
        onSilent();
        ended = false;
      }
      break;
    }
  }
  setPaused(false);
  setCurrent(null);
  return ended;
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
      outcome = await speak(line.text, mine);
      if (mine !== generation) return true;
      // Pausado no meio: o trecho é lido de novo.
    } while (outcome === 'interrupted');
    if (outcome === 'failed') return false;
  }
  return true;
}

type Spoken = 'done' | 'failed' | 'interrupted';

/** Quanto esperar o navegador carregar a lista de vozes. */
const VOICES_TIMEOUT = 1_000;

/** A lista pode vir vazia até `voiceschanged`. Pausar interrompe a espera. */
function voicesArrive(
  source: SpeechSynthesis,
): Promise<'done' | 'interrupted'> {
  return new Promise((resolve) => {
    const finish = (outcome: 'done' | 'interrupted') => {
      clearTimeout(timer);
      source.removeEventListener?.('voiceschanged', arrived);
      resolve(outcome);
    };
    const arrived = () => finish('done');
    const timer = setTimeout(arrived, VOICES_TIMEOUT);
    source.addEventListener?.('voiceschanged', arrived);
    interrupt = () => finish('interrupted');
  });
}

/**
 * Só fala com uma voz em português que esteja no aparelho: uma voz remota
 * mandaria o texto ao fabricante do navegador, e a política de conteúdo não
 * alcança isso. Sem ela, o texto continua na tela e o aviso aparece.
 */
async function speak(text: string, mine: number): Promise<Spoken> {
  if (!synth) return 'failed';
  if (synth.getVoices().length === 0) {
    const waited = await voicesArrive(synth);
    // Trocaram de fala ou saíram durante a espera: nada é lido.
    if (mine !== generation || waited === 'interrupted') return 'interrupted';
  }
  const voice = synth
    .getVoices()
    .find(
      (candidate) =>
        candidate.localService &&
        candidate.lang.replace('_', '-').toLowerCase() === 'pt-br',
    );
  if (!voice) return 'failed';
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'pt-BR';
  utterance.voice = voice;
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
