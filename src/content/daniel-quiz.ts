/**
 * Desafios de cada fase de "Daniel, fiel a Deus". O estado editorial é o do
 * episódio (daniel-review.ts). Cada pergunta e cada resposta saem do texto
 * bíblico (referência ao lado). Não há pontos, e nada liga a resposta da
 * criança à aprovação de Deus.
 */
import type { ArtName } from '../art/art';
import {
  makeVoice,
  type NarrationLine,
  type QuizOption,
  type QuizQuestion,
} from './episode.ts';

const option = (id: string, art: ArtName, say: string): QuizOption => ({
  id,
  art,
  say,
});

export const quiz: QuizQuestion[] = [
  {
    id: 'pediram',
    phase: 0,
    reference: 'Daniel 1.12',
    prompt: 'Toque no que Daniel pediu para comer.',
    backdrop: 'campo',
    options: [
      option('as-pedras', 'pedras', 'As pedras'),
      option('as-verduras', 'verduras', 'As verduras'),
      option('o-ouro', 'ouro', 'O ouro'),
    ],
    answer: ['as-verduras'],
    right: 'Sim. Daniel pediu verduras e água.',
  },
  {
    id: 'fiel',
    phase: 0,
    reference: 'Daniel 1.8',
    prompt: 'Quem decidiu continuar fiel a Deus? Toque nele.',
    backdrop: 'campo',
    options: [
      option('uma-ovelha', 'ovelha', 'Uma ovelha'),
      option('o-rei', 'nabucodonosor', 'O rei'),
      option('daniel', 'daniel', 'Daniel'),
    ],
    answer: ['daniel'],
    right: 'Sim. Daniel decidiu continuar fiel a Deus.',
  },
  {
    id: 'sonhou',
    phase: 1,
    reference: 'Daniel 2.1',
    prompt: 'Quem teve o sonho? Toque nele.',
    backdrop: 'ceu',
    options: [
      option('um-leao', 'leao', 'Um leão'),
      option('o-rei', 'nabucodonosor', 'O rei'),
      option('daniel', 'daniel', 'Daniel'),
    ],
    answer: ['o-rei'],
    right: 'Sim. O rei teve o sonho.',
  },
  {
    id: 'derrubou',
    phase: 1,
    reference: 'Daniel 2.34',
    prompt: 'Toque no que derrubou a estátua.',
    backdrop: 'ceu',
    options: [
      option('uma-flor', 'flor', 'Uma flor'),
      option('uma-pedra', 'pedra', 'Uma pedra'),
      option('a-coroa', 'coroa', 'A coroa'),
    ],
    answer: ['uma-pedra'],
    right: 'Sim. Uma pedra derrubou a estátua.',
  },
  {
    id: 'de-pe',
    phase: 2,
    reference: 'Daniel 3.12',
    prompt: 'Toque em um amigo que não se curvou.',
    backdrop: 'campo',
    options: [
      option('o-rei', 'nabucodonosor', 'O rei'),
      option('um-curvado', 'curvado', 'Um homem curvado'),
      option('sadraque', 'sadraque', 'Sadraque'),
    ],
    answer: ['sadraque'],
    right: 'Sim. Sadraque e os amigos adoravam só a Deus.',
  },
  {
    id: 'fogo',
    phase: 2,
    reference: 'Daniel 3.25',
    prompt: 'Toque no que havia na fornalha.',
    backdrop: 'campo',
    options: [
      option('a-agua', 'agua', 'A água'),
      option('o-fogo', 'chamas', 'O fogo'),
      option('uma-flor', 'flor', 'Uma flor'),
    ],
    answer: ['o-fogo'],
    right: 'Sim. Havia fogo, e Deus os protegeu.',
  },
  {
    id: 'copos',
    phase: 3,
    reference: 'Daniel 5.2–3',
    prompt: 'Toque no que o rei usou na festa.',
    backdrop: 'campo',
    options: [
      option('o-cesto', 'cesto', 'O cesto'),
      option('a-harpa', 'harpa', 'A harpa'),
      option('os-copos', 'copoOuro', 'Os copos'),
    ],
    answer: ['os-copos'],
    right: 'Sim. Os copos da casa de Deus.',
  },
  {
    id: 'leu',
    phase: 3,
    reference: 'Daniel 5.25–28',
    prompt: 'Quem leu a escrita? Toque nele.',
    backdrop: 'campo',
    options: [
      option('um-leao', 'leao', 'Um leão'),
      option('o-rei-belsazar', 'belsazar', 'O rei Belsazar'),
      option('daniel', 'danielIdoso', 'Daniel'),
    ],
    answer: ['daniel'],
    right: 'Sim. Daniel leu a escrita.',
  },
];

export const questionsOf = (phase: number) =>
  quiz.filter((item) => item.phase === phase);

const voice = makeVoice('daniel', 'Daniel');
export const { promptLine, rightLine, optionLine } = voice;

/**
 * Os trechos dos desafios, sem repetir as figuras. "Quase" e "Olhe" são as falas
 * comuns, em audio/noe.
 */
export function quizLines(): NarrationLine[] {
  const all = quiz.flatMap((q) => [
    promptLine(q),
    rightLine(q),
    ...q.options.map(optionLine),
  ]);
  return [...new Map(all.map((item) => [item.id, item])).values()];
}
