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
  {
    id: 'riacho',
    phase: 1,
    reference: '1 Samuel 17.40',
    prompt: 'Toque no que Davi pegou no riacho.',
    backdrop: 'campo',
    options: [
      option('uma-flor', 'flor', 'Uma flor'),
      option('as-pedras', 'pedras', 'As pedras'),
      option('o-jarro', 'jarro', 'O jarro'),
    ],
    answer: ['as-pedras'],
    right: 'Sim. Davi pegou cinco pedras lisas.',
  },
  {
    id: 'confiou',
    phase: 1,
    reference: '1 Samuel 17.45–47',
    prompt: 'Quem confiou no Senhor? Toque nele.',
    backdrop: 'campo',
    options: [
      option('golias', 'golias', 'Golias'),
      option('uma-ovelha', 'ovelha', 'Uma ovelha'),
      option('davi', 'davi', 'Davi'),
    ],
    answer: ['davi'],
    right: 'Sim. Davi confiou no Senhor.',
  },
  {
    id: 'tocava',
    phase: 2,
    reference: '1 Samuel 16.23',
    prompt: 'Toque no que Davi tocava para Saul.',
    backdrop: 'campo',
    options: [
      option('o-cajado', 'cajado', 'O cajado'),
      option('a-harpa', 'harpa', 'A harpa'),
      option('o-jarro', 'jarro', 'O jarro'),
    ],
    answer: ['a-harpa'],
    right: 'Sim. Davi tocava harpa.',
  },
  {
    id: 'amigo',
    phase: 2,
    reference: '1 Samuel 18.1–3',
    prompt: 'Quem era o grande amigo de Davi? Toque nele.',
    backdrop: 'campo',
    options: [
      option('golias', 'golias', 'Golias'),
      option('jonatas', 'jonatas', 'Jônatas'),
      option('uma-ovelha', 'ovelha', 'Uma ovelha'),
    ],
    answer: ['jonatas'],
    right: 'Isso! Jônatas era o grande amigo de Davi.',
  },
  {
    id: 'levou',
    phase: 3,
    reference: '2 Samuel 6.12–15',
    prompt: 'Toque no que Davi levou para Jerusalém.',
    backdrop: 'campo',
    options: [
      option('o-jarro', 'jarro', 'O jarro'),
      option('a-arca-da-alianca', 'arcaAlianca', 'A arca da aliança'),
      option('as-pedras', 'pedras', 'As pedras'),
    ],
    answer: ['a-arca-da-alianca'],
    right: 'Sim. Davi levou a arca da aliança.',
  },
  {
    id: 'musica',
    phase: 3,
    reference: '2 Samuel 6.5',
    prompt: 'Toque no que fazia música.',
    backdrop: 'campo',
    options: [
      option('a-madeira', 'madeira', 'A madeira'),
      option('o-cesto', 'cesto', 'O cesto'),
      option('o-tamborim', 'tamborim', 'O tamborim'),
    ],
    answer: ['o-tamborim'],
    right: 'Isso! O povo tocou com alegria.',
  },
  {
    id: 'juntou',
    phase: 5,
    reference: '1 Crônicas 22.14',
    prompt: 'Toque no que Davi juntou para a casa de Deus.',
    backdrop: 'campo',
    options: [
      option('a-flor', 'flor', 'A flor'),
      option('o-ouro', 'ouro', 'O ouro'),
      option('a-ovelha', 'ovelha', 'A ovelha'),
    ],
    answer: ['o-ouro'],
    right: 'Sim. Davi juntou ouro, e também prata, pedras e madeira.',
  },
  {
    id: 'construir',
    phase: 5,
    reference: '1 Crônicas 22.9–10',
    prompt: 'Quem ia construir a casa de Deus? Toque nele.',
    backdrop: 'campo',
    options: [
      option('saul', 'saul', 'Saul'),
      option('golias', 'golias', 'Golias'),
      option('salomao', 'salomao', 'Salomão'),
    ],
    answer: ['salomao'],
    right: 'Sim. Salomão, o filho de Davi.',
  },
  {
    id: 'construiu',
    phase: 6,
    reference: '1 Reis 6.1',
    prompt: 'Toque no que Salomão construiu.',
    backdrop: 'campo',
    options: [
      option('a-arca-de-noe', 'arca', 'A arca de Noé'),
      option('o-cesto', 'cesto', 'O cesto'),
      option('o-templo', 'templo', 'O templo'),
    ],
    answer: ['o-templo'],
    right: 'Sim. Salomão construiu o templo.',
  },
  {
    id: 'ordem',
    phase: 6,
    reference: '1 Samuel 16.11–13; 2 Samuel 5.3; 1 Reis 6.1',
    prompt:
      'Monte a história. Toque no que aconteceu primeiro, depois no seguinte, e por último.',
    backdrop: 'campo',
    options: [
      option('davi-rei', 'daviRei', 'Davi, o rei'),
      option('o-templo', 'templo', 'O templo'),
      option('davi-pastor', 'daviOvelha', 'Davi, o pastor'),
    ],
    answer: ['davi-pastor', 'davi-rei', 'o-templo'],
    right: 'Sim. Você montou a história.',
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
