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
