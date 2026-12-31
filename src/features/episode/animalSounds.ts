/** Sons curtos e originais, sintetizados na hora: nada a baixar. */
import { useSoundStore } from '../../stores/soundStore';
import { getAudioContext } from './audioContext';

/** Um tom: começo, duração (s), frequências ao longo dele, forma e tremor. */
type Tone = [number, number, number[], OscillatorType, number?];

const SHEEP: Tone[] = [[0, 0.7, [420, 400, 370], 'triangle', 14]];
const OX: Tone[] = [[0, 0.8, [150, 175, 150, 105], 'sawtooth', 6]];
const GOAT: Tone[] = [[0, 0.6, [520, 560, 480], 'triangle', 24]];
/** Para o par sem voz de bicho: duas notas que sobem. */
const PAIR: Tone[] = [
  [0, 0.14, [660, 660], 'sine'],
  [0.12, 0.22, [990, 990], 'sine'],
];

/** Uma corda da harpa de Davi: a mesma forma, em outra altura. */
const string = (pitch: number): Tone[] => [
  [0, 0.9, [pitch, pitch], 'triangle'],
];

/** Os três instrumentos da arca (2 Samuel 6.5): a harpa dá as três notas. */
const HARPS: Tone[] = [262, 330, 392].map((pitch, i): Tone => [
  i * 0.15,
  0.7,
  [pitch, pitch],
  'triangle',
]);
/** Duas batidas curtas, que descem. */
const TAMBOURINES: Tone[] = [0, 0.3].map((start): Tone => [
  start,
  0.2,
  [240, 90],
  'triangle',
]);
/** Metal: duas alturas agudas que tremem. */
const CYMBALS: Tone[] = [
  [0, 0.7, [2350, 2300], 'triangle', 37],
  [0, 0.7, [3150, 3100], 'triangle', 53],
];

/** Por chamado, carta ou alvo; quem não tem som próprio não está aqui. */
const SOUNDS: Partial<Record<string, Tone[]>> = {
  ovelhas: SHEEP,
  // Dó, mi e sol.
  corda1: string(262),
  corda2: string(330),
  corda3: string(392),
  harpas: HARPS,
  tamborins: TAMBOURINES,
  cimbalos: CYMBALS,
  boi: OX,
  bois: OX,
  cabra: GOAT,
  cabras: GOAT,
  par: PAIR,
  leao: [[0, 0.8, [90, 150, 110, 70], 'sawtooth', 28]],
  elefante: [[0, 0.75, [300, 620, 560, 340], 'sawtooth', 9]],
  girafa: [[0, 0.7, [150, 190, 160], 'sine', 5]],
  ovelha: SHEEP,
  passaro: [0, 0.18, 0.36, 0.6].map((start): Tone => [
    start,
    0.14,
    [2200, 3200, 2600],
    'sine',
  ]),
};

/** false: não houve som (sem som, efeitos desligados ou sem áudio). Nunca lança erro. */
export function playAnimalSound(id: string): boolean {
  const tones = SOUNDS[id];
  if (!tones || !useSoundStore.getState().effects) return false;
  const context = getAudioContext();
  if (!context) return false;
  try {
    for (const tone of tones) playTone(context, tone);
    return true;
  } catch (error) {
    console.warn(error);
    return false;
  }
}

function playTone(
  context: AudioContext,
  [start, length, pitches, type, tremble]: Tone,
): void {
  const from = context.currentTime + start;
  const oscillator = context.createOscillator();
  const volume = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueCurveAtTime(pitches, from, length);
  volume.gain.setValueAtTime(0, from);
  volume.gain.linearRampToValueAtTime(0.18, from + 0.05);
  volume.gain.linearRampToValueAtTime(0, from + length);
  oscillator.connect(volume).connect(context.destination);
  if (tremble) {
    const wobble = context.createOscillator();
    const depth = context.createGain();
    wobble.frequency.value = tremble;
    depth.gain.value = pitches[0] * 0.08;
    wobble.connect(depth).connect(oscillator.frequency);
    wobble.start(from);
    wobble.stop(from + length);
  }
  oscillator.start(from);
  oscillator.stop(from + length);
}
