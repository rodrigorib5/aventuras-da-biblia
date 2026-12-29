/**
 * Desafios de cada fase de "Moisés e o êxodo". O estado editorial é o do
 * episódio (moises-review.ts). Cada pergunta e cada resposta saem do texto de
 * Êxodo (referência ao lado). Não há pontos, e nada liga a resposta da criança à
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
    id: 'lugar',
    phase: 0,
    reference: 'Êxodo 2.3',
    prompt: 'Toque no lugar onde a mãe pôs o bebê.',
    backdrop: 'campo',
    options: [
      option('cesto', 'cesto', 'O cesto'),
      option('jarro', 'jarro', 'O jarro'),
      option('presente', 'presente', 'Presente'),
    ],
    answer: ['cesto'],
    right: 'Sim. Ela pôs o bebê em um cesto.',
  },
  {
    id: 'achou',
    phase: 0,
    reference: 'Êxodo 2.5–6',
    prompt: 'Quem achou o cesto no rio? Toque nela.',
    backdrop: 'ceu',
    options: [
      option('uma-ovelha', 'ovelha', 'Uma ovelha'),
      option('filha-farao', 'filhaFarao', 'A filha do faraó'),
      option('uma-palmeira', 'palmeira', 'Uma palmeira'),
    ],
    answer: ['filha-farao'],
    right: 'Sim. A filha do faraó achou o cesto.',
  },
  {
    id: 'fogo',
    phase: 1,
    reference: 'Êxodo 3.2',
    prompt: 'Toque no que pegava fogo e não se queimava.',
    backdrop: 'campo',
    options: [
      option('a-palmeira', 'palmeira', 'A palmeira'),
      option('o-arbusto', 'arbusto', 'O arbusto'),
      option('madeira', 'madeira', 'A madeira'),
    ],
    answer: ['o-arbusto'],
    right: 'Isso! O arbusto pegava fogo e não se queimava.',
  },
  {
    id: 'pes',
    phase: 1,
    reference: 'Êxodo 3.5',
    prompt: 'Toque no que Moisés tirou dos pés.',
    backdrop: 'campo',
    options: [
      option('sandalias', 'sandalias', 'As sandálias'),
      option('cajado', 'cajado', 'O cajado'),
      option('jarro', 'jarro', 'O jarro'),
    ],
    answer: ['sandalias'],
    right: 'Isso! Ele tirou as sandálias, porque o lugar era santo.',
  },
];

export const questionsOf = (phase: number) =>
  quiz.filter((item) => item.phase === phase);

const voice = makeVoice('moises');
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
