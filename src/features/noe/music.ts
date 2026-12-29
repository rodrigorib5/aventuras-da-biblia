/**
 * Música original do projeto, calculada no aparelho: nada a baixar, nada de
 * terceiros. Uma melodia lenta em dó pentatônico, em repetição.
 */
import { getAudioContext } from './audioContext';

/** Um tempo, em segundos: 32 tempos, 24 s. */
const BEAT = 0.75;

const C4 = 261.63;
const D4 = 293.66;
const E4 = 329.63;
const G4 = 392;
const A4 = 440;
const C5 = 523.25;
const D5 = 587.33;

/** A melodia, um lugar por tempo; 0 é pausa. */
const MELODY = [
  [E4, 0, G4, A4, G4, 0, E4, 0],
  [D4, E4, G4, 0, C5, 0, A4, 0],
  [A4, 0, C5, D5, C5, 0, G4, 0],
  [E4, D4, E4, 0, C4, 0, 0, 0],
].flat();

/** Uma nota grave a cada quatro tempos (dó, lá, fá e sol). */
const BASS = [130.81, 110, 87.31, 130.81, 87.31, 130.81, 98, 130.81];

/** Soma uma nota; a cauda que passa do fim entra no começo. */
function addNote(
  samples: Float32Array,
  rate: number,
  at: number,
  frequency: number,
  volume: number,
  seconds: number,
): void {
  const from = Math.round(at * rate);
  const length = Math.round(seconds * rate);
  for (let i = 0; i < length; i++) {
    const t = i / rate;
    const phase = 2 * Math.PI * frequency * t;
    // Ataque suave e queda longa, que chega a zero no fim da nota.
    const envelope =
      Math.min(1, t / 0.08) * Math.exp(-t / 0.7) * (1 - i / length);
    samples[(from + i) % samples.length] +=
      volume * envelope * (Math.sin(phase) + 0.2 * Math.sin(2 * phase));
  }
}

export function musicSamples(rate: number): Float32Array<ArrayBuffer> {
  const samples = new Float32Array(Math.round(MELODY.length * BEAT * rate));
  MELODY.forEach((frequency, beat) => {
    if (frequency) addNote(samples, rate, beat * BEAT, frequency, 0.3, 2.5);
  });
  BASS.forEach((frequency, bar) => {
    addNote(samples, rate, bar * 4 * BEAT, frequency, 0.18, 3);
  });
  return samples;
}

const RATE = 22050;
/** Baixa, para não competir com a voz; mais baixa ainda enquanto ela fala. */
const VOLUME = 0.2;
const DUCKED = 0.06;
const FADE = 0.8;

let buffer: AudioBuffer | undefined;
let playing: { source: AudioBufferSourceNode; gain: GainNode } | undefined;
let ducked = false;
const listeners = new Set<() => void>();

export const musicPlaying = (): boolean => playing !== undefined;

export function onMusicChange(notify: () => void): () => void {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

export function startMusic(): void {
  if (playing) return;
  const context = getAudioContext();
  if (!context) return;
  try {
    if (!buffer) {
      const samples = musicSamples(RATE);
      buffer = context.createBuffer(1, samples.length, RATE);
      buffer.copyToChannel(samples, 0);
    }
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    source.loop = true;
    gain.gain.setValueAtTime(0, context.currentTime);
    gain.gain.linearRampToValueAtTime(
      ducked ? DUCKED : VOLUME,
      context.currentTime + FADE,
    );
    source.connect(gain).connect(context.destination);
    source.start();
    playing = { source, gain };
    listeners.forEach((notify) => notify());
  } catch (error) {
    console.warn(error);
  }
}

export function stopMusic(): void {
  if (!playing) return;
  const { source, gain } = playing;
  playing = undefined;
  const now = source.context.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(gain.gain.value, now);
  gain.gain.linearRampToValueAtTime(0, now + FADE / 2);
  source.stop(now + FADE / 2);
  listeners.forEach((notify) => notify());
}

/** Abaixa a música enquanto a narração fala. */
export function duckMusic(value: boolean): void {
  ducked = value;
  if (!playing) return;
  const { gain, source } = playing;
  const now = source.context.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setTargetAtTime(value ? DUCKED : VOLUME, now, 0.2);
}
