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
  {
    id: 'junto',
    phase: 2,
    reference: 'Êxodo 5.1',
    prompt: 'Quem foi falar com o faraó junto com Moisés? Toque nele.',
    backdrop: 'ceu',
    options: [
      option('o-bebe', 'cestoBebe', 'O bebê no cesto'),
      option('arao', 'arao', 'Arão'),
      option('uma-ovelha', 'ovelha', 'Uma ovelha'),
    ],
    answer: ['arao'],
    right: 'Isso! Arão, irmão de Moisés, foi com ele.',
  },
  {
    id: 'obedecer',
    phase: 2,
    reference: 'Êxodo 5.2',
    prompt: 'Toque em quem não quis obedecer a Deus.',
    backdrop: 'campo',
    options: [
      option('arao', 'arao', 'Arão'),
      option('moises', 'moises', 'Moisés'),
      option('o-farao', 'farao', 'O faraó'),
    ],
    answer: ['o-farao'],
    right: 'Isso! O faraó não quis deixar o povo ir.',
  },
  {
    id: 'agua',
    phase: 3,
    reference: 'Êxodo 7.20',
    prompt: 'Toque no lugar onde a água virou sangue.',
    backdrop: 'ceu',
    options: [
      option('a-palmeira', 'palmeira', 'A palmeira'),
      option('o-rio', 'rio', 'O rio'),
      option('a-piramide', 'piramide', 'A pirâmide'),
    ],
    answer: ['o-rio'],
    right: 'Sim. A água do rio virou sangue.',
  },
  {
    id: 'escuro',
    phase: 3,
    reference: 'Êxodo 10.23',
    prompt:
      'O Egito ficou escuro. Toque no que o povo de Israel tinha em casa.',
    backdrop: 'campo',
    options: [
      option('luz', 'luz', 'Luz'),
      option('flor', 'flor', 'Flor'),
      option('pedra', 'pedra', 'Pedra'),
    ],
    answer: ['luz'],
    right: 'Sim. Nas casas do povo de Israel havia luz.',
  },
  {
    id: 'marcou',
    phase: 4,
    reference: 'Êxodo 12.7, 13',
    prompt: 'Toque no lugar que a família marcou, como Deus mandou.',
    backdrop: 'campo',
    options: [
      option('a-janela', 'janela', 'A janela'),
      option('jarro', 'jarro', 'O jarro'),
      option('a-porta', 'porta', 'A porta'),
    ],
    answer: ['a-porta'],
    right: 'Sim. Deus mandou marcar a porta, e guardou aquela casa.',
  },
  {
    id: 'comeu',
    phase: 4,
    reference: 'Êxodo 12.8',
    prompt: 'Toque no que a família comeu, sem fermento.',
    backdrop: 'campo',
    options: [
      option('o-pao', 'pao', 'O pão'),
      option('um-peixe', 'peixe', 'Um peixe'),
      option('uma-flor', 'flor', 'Uma flor'),
    ],
    answer: ['o-pao'],
    right: 'Sim. Eles comeram pão sem fermento.',
  },
  {
    id: 'de-dia',
    phase: 5,
    reference: 'Êxodo 13.21',
    prompt: 'De dia, o que ia na frente do povo? Toque nela.',
    backdrop: 'ceu',
    options: [
      option('a-nuvem', 'colunaNuvem', 'A coluna de nuvem'),
      option('o-sol', 'sol', 'O sol'),
      option('uma-ovelha', 'ovelha', 'Uma ovelha'),
    ],
    answer: ['a-nuvem'],
    right: 'Isso! De dia, uma coluna de nuvem mostrava o caminho.',
  },
  {
    id: 'de-noite',
    phase: 5,
    reference: 'Êxodo 13.21',
    prompt: 'E de noite? Toque no que ia na frente do povo.',
    backdrop: 'campo',
    options: [
      option('a-lua', 'lua', 'A lua'),
      option('a-coluna-fogo', 'colunaFogo', 'A coluna de fogo'),
      option('uma-estrela', 'estrela', 'Uma estrela'),
    ],
    answer: ['a-coluna-fogo'],
    right: 'Isso! De noite, uma coluna de fogo iluminava o caminho.',
  },
  {
    id: 'chao',
    phase: 6,
    reference: 'Êxodo 14.22',
    prompt: 'Toque no chão onde o povo pisou, no meio do mar.',
    backdrop: 'ceu',
    options: [
      option('a-agua', 'agua', 'A água'),
      option('a-terra', 'terraSeca', 'A terra seca'),
      option('uma-flor', 'flor', 'Uma flor'),
    ],
    answer: ['a-terra'],
    right: 'Sim. O povo passou em terra seca.',
  },
  {
    id: 'montar',
    phase: 6,
    reference: 'Êxodo 2.3; 3.2; 14.22',
    prompt:
      'Monte a história. Toque no que aconteceu primeiro, depois no seguinte, e por último.',
    backdrop: 'campo',
    options: [
      option('o-arbusto-chamas', 'sarca', 'O arbusto em chamas'),
      option('o-caminho', 'mar', 'O caminho no mar'),
      option('o-bebe', 'cestoBebe', 'O bebê no cesto'),
    ],
    answer: ['o-bebe', 'o-arbusto-chamas', 'o-caminho'],
    right: 'Sim. Você montou a história.',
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
