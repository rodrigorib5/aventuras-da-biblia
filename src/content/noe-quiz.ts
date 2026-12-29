/**
 * Desafios de cada fase — RASCUNHO, sem revisão bíblico-teológica.
 * Cada pergunta e cada resposta saem de Gênesis 6–9 (referência ao lado).
 * Não há pontos, e nada liga a resposta da criança à aprovação de Deus.
 */
import type { ArtName } from '../art/art';
import type { NarrationLine } from './noe';

export interface QuizOption {
  id: string;
  art: ArtName;
  /** Falado e usado como nome acessível. */
  say: string;
}

export interface QuizQuestion {
  id: string;
  /** Índice da fase (0 a 5). */
  phase: number;
  reference: string;
  editorialStatus: 'draft';
  prompt: string;
  /** Cenário onde as figuras aparecem. */
  backdrop: 'campo' | 'ceu' | 'chuva';
  options: QuizOption[];
  /** Uma resposta só, ou a sequência em que as figuras devem ser tocadas. */
  answer: string[];
  right: string;
}

const option = (id: string, art: ArtName, say: string): QuizOption => ({
  id,
  art,
  say,
});

const question = (
  data: Omit<QuizQuestion, 'editorialStatus'>,
): QuizQuestion => ({ ...data, editorialStatus: 'draft' });

export const quiz: QuizQuestion[] = [
  question({
    id: 'andava',
    phase: 0,
    reference: 'Gênesis 6.9',
    prompt: 'Quem andava com Deus? Toque nele.',
    backdrop: 'campo',
    options: [
      option('leao', 'leao', 'Leão'),
      option('noe', 'noe', 'Noé'),
      option('girafa', 'girafa', 'Girafa'),
    ],
    answer: ['noe'],
    right: 'Isso! Noé andava com Deus.',
  }),
  question({
    id: 'material',
    phase: 1,
    reference: 'Gênesis 6.14, 22',
    prompt: 'Toque no que Noé usou para fazer a arca.',
    backdrop: 'campo',
    options: [
      option('pedra', 'pedra', 'Pedra'),
      option('flor', 'flor', 'Flor'),
      option('madeira', 'madeira', 'Madeira'),
    ],
    answer: ['madeira'],
    right: 'Isso! A arca era de madeira.',
  }),
  question({
    id: 'guardar',
    phase: 1,
    reference: 'Gênesis 6.21–22',
    prompt: 'Toque no que Noé guardou para todos comerem.',
    backdrop: 'ceu',
    options: [
      option('presente', 'presente', 'Presente'),
      option('comida', 'comida', 'Cesto de comida'),
      option('pedra', 'pedra', 'Pedra'),
    ],
    answer: ['comida'],
    right: 'Isso! Noé guardou comida para a família e para os animais.',
  }),
  question({
    id: 'pessoas',
    phase: 2,
    reference: 'Gênesis 7.13',
    prompt: 'Quantas pessoas entraram na arca? Toque no grupo certo.',
    backdrop: 'campo',
    options: [
      option('uma', 'pessoas1', 'Uma pessoa'),
      option('oito', 'pessoas8', 'Oito pessoas'),
      option('tres', 'pessoas3', 'Três pessoas'),
    ],
    answer: ['oito'],
    right:
      'Isso! Oito pessoas: Noé, sua esposa, seus filhos e as esposas deles.',
  }),
  question({
    id: 'fechou',
    phase: 2,
    reference: 'Gênesis 7.16',
    prompt: 'Toque no que o Senhor fechou.',
    backdrop: 'ceu',
    options: [
      option('porta', 'porta', 'A porta'),
      option('janela', 'janela', 'A janela'),
      option('presente', 'presente', 'Presente'),
    ],
    answer: ['porta'],
    right: 'Isso! O Senhor fechou a porta da arca.',
  }),
  question({
    id: 'caiu',
    phase: 3,
    reference: 'Gênesis 7.12',
    prompt: 'Toque no que caiu do céu por muitos dias.',
    backdrop: 'ceu',
    options: [
      option('flor', 'flor', 'Flor'),
      option('chuva', 'nuvem', 'Chuva'),
      option('estrela', 'estrela', 'Estrela'),
    ],
    answer: ['chuva'],
    right: 'Sim. Choveu quarenta dias e quarenta noites.',
  }),
  question({
    id: 'guardados',
    phase: 3,
    reference: 'Gênesis 7.23',
    prompt: 'Toque no lugar onde Noé e sua família ficaram guardados.',
    backdrop: 'chuva',
    options: [
      option('casa', 'casa', 'Uma casa'),
      option('arvore', 'arvore', 'Uma árvore'),
      option('arca', 'arca', 'A arca'),
    ],
    answer: ['arca'],
    right: 'Sim. Deus guardou quem estava na arca.',
  }),
  question({
    id: 'primeiro',
    phase: 4,
    reference: 'Gênesis 8.7–8',
    prompt: 'Qual pássaro Noé soltou primeiro? Toque nele.',
    backdrop: 'ceu',
    options: [
      option('pomba', 'pomba', 'A pomba'),
      option('corvo', 'corvo', 'O corvo'),
    ],
    answer: ['corvo'],
    right: 'Isso! Primeiro foi o corvo.',
  }),
  question({
    id: 'bico',
    phase: 4,
    reference: 'Gênesis 8.11',
    prompt: 'Toque no que a pomba trouxe no bico.',
    backdrop: 'campo',
    options: [
      option('flor', 'flor', 'Flor'),
      option('peixe', 'peixe', 'Peixe'),
      option('folha', 'folha', 'Folha de oliveira'),
    ],
    answer: ['folha'],
    right: 'Isso! Uma folha de oliveira no bico.',
  }),
  question({
    id: 'sinal',
    phase: 5,
    reference: 'Gênesis 9.13',
    prompt: 'Toque no que apareceu nas nuvens como sinal da promessa.',
    backdrop: 'ceu',
    options: [
      option('sol', 'sol', 'Sol'),
      option('arco', 'arcoiris', 'Arco-íris'),
      option('lua', 'lua', 'Lua'),
    ],
    answer: ['arco'],
    right: 'Isso! O arco nas nuvens é o sinal da aliança.',
  }),
  question({
    id: 'ordem',
    phase: 5,
    reference: 'Gênesis 6.14; 7.12; 9.13',
    prompt:
      'Monte a história. Toque no que aconteceu primeiro, depois no seguinte, e por último.',
    backdrop: 'campo',
    options: [
      option('ordem-chuva', 'nuvem', 'A chuva do dilúvio'),
      option('ordem-arco', 'arcoiris', 'O arco nas nuvens'),
      option('ordem-arca', 'madeira', 'Noé faz a arca'),
    ],
    answer: ['ordem-arca', 'ordem-chuva', 'ordem-arco'],
    right: 'Isso! Você montou a história.',
  }),
];

export const questionsOf = (phase: number) =>
  quiz.filter((item) => item.phase === phase);

const line = (id: string, text: string): NarrationLine => ({
  id,
  text,
  kind: 'narration',
});

export const promptLine = (q: QuizQuestion) => line(`quiz-${q.id}`, q.prompt);
export const rightLine = (q: QuizQuestion) =>
  line(`quiz-${q.id}-certo`, q.right);
export const optionLine = (o: QuizOption) => line(`quiz-op-${o.id}`, o.say);
export const almostLine = line('quiz-quase', 'Quase! Tente de novo.');
export const showLine = line('quiz-olhe', 'Olhe! É este aqui. Toque nele.');

/** Todos os trechos dos desafios, sem repetir as figuras. */
export function quizLines(): NarrationLine[] {
  const all = [
    almostLine,
    showLine,
    ...quiz.flatMap((q) => [
      promptLine(q),
      rightLine(q),
      ...q.options.map(optionLine),
    ]),
  ];
  return [...new Map(all.map((item) => [item.id, item])).values()];
}
