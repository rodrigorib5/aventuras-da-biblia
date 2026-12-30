/**
 * Desafios de cada fase de "Davi, pastor e rei". O estado editorial é o do
 * episódio (davi-review.ts). Cada pergunta e cada resposta saem do texto bíblico
 * (referência ao lado). Não há pontos, e nada liga a resposta da criança à
 * aprovação de Deus.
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
    id: 'cuidava',
    phase: 0,
    reference: '1 Samuel 16.11',
    prompt: 'Toque no que Davi cuidava.',
    backdrop: 'campo',
    options: [
      option('um-boi', 'boi', 'Um boi'),
      option('uma-ovelha', 'ovelha', 'Uma ovelha'),
      option('um-leao', 'leao', 'Um leão'),
    ],
    answer: ['uma-ovelha'],
    right: 'Sim. Davi cuidava das ovelhas do pai.',
  },
  {
    id: 'olha',
    phase: 0,
    reference: '1 Samuel 16.7',
    prompt: 'Para onde Deus olha? Toque.',
    backdrop: 'ceu',
    options: [
      option('a-roupa', 'roupa', 'A roupa'),
      option('a-coroa', 'coroa', 'A coroa'),
      option('o-coracao', 'coracao', 'O coração'),
    ],
    answer: ['o-coracao'],
    right: 'Isso! Deus olha o coração.',
  },
];

export const questionsOf = (phase: number) =>
  quiz.filter((item) => item.phase === phase);

const voice = makeVoice('davi', 'Davi');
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
