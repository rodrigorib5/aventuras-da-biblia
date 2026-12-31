/**
 * O que uma história entrega às telas, e as falas montadas do mesmo jeito para
 * todas. Só entra aqui o que mais de uma história usa.
 */
import type { ArtName } from '../art/art';
import type { Story } from './storySchema.ts';

export type StoryId = 'noe' | 'moises' | 'davi' | 'daniel';

/** As pastas de áudio além da de Noé. */
type Folder = Exclude<StoryId, 'noe'>;

/** Um trecho narrado: um arquivo em public/audio/<pasta>/<id>.mp3. */
export interface NarrationLine {
  id: string;
  text: string;
  kind: 'narration' | 'dramatization';
  /** A pasta do áudio. Sem ela, vale a de Noé, onde estão as falas comuns. */
  folder?: Folder;
  /** Quem diz uma fala encenada. Sem ele, Noé. */
  speaker?: string;
}

/** Um alvo de atividade. */
export interface Touch {
  id: string;
  /** Narrado quando a criança toca. Sem ele, o toque não muda a narração. */
  say?: string;
  /** O som do toque (animalSounds.ts). */
  sound?: string;
}

/** Uma pessoa a tocar, que sempre tem fala. */
export interface Hotspot extends Touch {
  say: string;
}

/** Fala criada para a brincadeira. Nunca é citação da Bíblia. */
export interface DialogueLine {
  characterId: string;
  kind: 'dramatization';
  text: string;
}

export interface Call {
  id: string;
  label: string;
  noah: DialogueLine;
  say: string;
}

export interface GatherMap {
  noah: DialogueLine;
  instruction: string;
  family: Hotspot[];
  animalsText: string;
  animalsNoah: DialogueLine;
  animalsInstruction: string;
  calls: Call[];
  door: string;
}

/** Uma brincadeira depois da cena: montar um desenho ou achar os pares. */
export interface Game {
  id: string;
  type: 'puzzle' | 'memory';
  reference: string;
  instruction: string;
  right: string;
  done: string;
}

/** Buscar pessoas no mapa, como uma história o escreve. */
export interface Meeting {
  /** Fala encenada ao abrir a cena. */
  say: DialogueLine;
  instruction: string;
  people: Hotspot[];
  /** Com todos reunidos. */
  gathered: string;
  gatheredSay: DialogueLine;
  gatheredInstruction: string;
  callsLabel: string;
  calls: {
    id: string;
    label: string;
    art: ArtName;
    say: string;
    drama?: DialogueLine;
  }[];
  /** Depois do último chamado, quando a cena ainda tem alvos para tocar. */
  follow?: string;
  closing: string;
}

/** O que a tela de buscar pessoas usa, igual para as duas histórias. */
export interface Gather {
  people: { id: string; line: NarrationLine }[];
  /** Quem já está no começo: 1 (Noé, ou Moisés). */
  start: number;
  counter: string;
  button: string;
  /** Com todos reunidos. */
  gathered: NarrationLine[];
  /** Nome do grupo de botões. */
  callsLabel: string;
  calls: {
    id: string;
    label: string;
    art: ArtName;
    lines: NarrationLine[];
  }[];
  follow?: NarrationLine;
  closing: NarrationLine;
}

/** Uma carta do jogo de pares. */
export interface MemoryCard {
  id: string;
  art: ArtName;
  /** O nome, escrito e falado. */
  line: NarrationLine;
  /** O som do achado (animalSounds.ts). */
  sound?: string;
}

export interface Scene {
  id: string;
  title: string;
  reference: string;
  /** Descrição do desenho, para leitores de tela. */
  picture: string;
  narratorText: string;
  map?: GatherMap;
  meeting?: Meeting;
  activity?: {
    instruction: string;
    /** 'qualquer': em qualquer ordem. 'sequencia': um passo de cada vez. */
    order: 'qualquer' | 'sequencia';
    hotspots: Touch[];
    done: string;
    /** A instrução escrita vale só para os primeiros toques; sem isto, todos. */
    instructionTaps?: number;
  };
  game?: Game;
}

/** Uma pessoa da história, para a criança conhecer. */
export interface Character {
  id: string;
  name: string;
  /** Lido e narrado. Paráfrase do que as referências dizem. */
  say: string;
  references: string[];
}

export interface QuizOption {
  id: string;
  art: ArtName;
  /** Falado e usado como nome acessível. */
  say: string;
}

export interface QuizQuestion {
  id: string;
  /** Índice da fase. */
  phase: number;
  reference: string;
  prompt: string;
  /** Cenário onde as figuras aparecem. */
  backdrop: 'campo' | 'ceu' | 'chuva';
  options: QuizOption[];
  /** Uma resposta só, ou a sequência em que as figuras devem ser tocadas. */
  answer: string[];
  right: string;
}

export interface Celebration {
  /** Partes sobre o juízo se concluem sem festa. */
  sober: boolean;
  text: string;
}

/**
 * Lembrança fixa, ganha depois de uma fase (`afterPhase`) ou de uma atividade
 * (`afterGame`). `phase` é a fase em que se ganha.
 */
export interface Gift {
  id: string;
  afterPhase?: number;
  afterGame?: string;
  phase: number;
  name: string;
  line: NarrationLine;
  /** false: não ocupa um dos dois lugares do caminho do mapa. */
  trail?: false;
}

/**
 * Monta as falas de uma história. Sem pasta, saem exatamente como as de Noé: um
 * campo a mais mudaria o código do texto que o revisor leu.
 */
export function makeVoice(folder?: Folder, speaker?: string) {
  const narration = (id: string, text: string): NarrationLine => ({
    id,
    text,
    kind: 'narration',
    ...(folder && { folder }),
  });
  const drama = (id: string, line: DialogueLine): NarrationLine => ({
    id,
    text: line.text,
    kind: line.kind,
    ...(folder && { folder }),
    ...(speaker && { speaker }),
  });

  return {
    narration,
    drama,
    /** O que se ouve e se lê ao abrir a cena. */
    introLines(scene: Scene): NarrationLine[] {
      const lines = [narration(`${scene.id}-narracao`, scene.narratorText)];
      if (scene.activity) {
        lines.push(
          narration(`${scene.id}-instrucao`, scene.activity.instruction),
        );
      }
      if (scene.map) {
        lines.push(
          drama(`${scene.id}-noe`, scene.map.noah),
          narration(`${scene.id}-instrucao`, scene.map.instruction),
        );
      }
      if (scene.meeting) {
        lines.push(
          drama(`${scene.id}-chamada`, scene.meeting.say),
          narration(`${scene.id}-instrucao`, scene.meeting.instruction),
        );
      }
      return lines;
    },
    /** As falas de buscar pessoas, para a cena que tem `meeting`. */
    gatherOf({ id, meeting }: Scene): Gather | undefined {
      if (!meeting) return;
      return {
        people: meeting.people.map((person) => ({
          id: person.id,
          line: narration(person.id, person.say),
        })),
        start: 1,
        counter: 'Pessoas',
        button: 'Buscar as pessoas',
        gathered: [
          narration(`${id}-reunidos`, meeting.gathered),
          drama(`${id}-reunidos-fala`, meeting.gatheredSay),
          narration(`${id}-reunidos-instrucao`, meeting.gatheredInstruction),
        ],
        callsLabel: meeting.callsLabel,
        calls: meeting.calls.map((call) => ({
          id: call.id,
          label: call.label,
          art: call.art,
          lines: [
            ...(call.drama
              ? [drama(`chamado-${call.id}-fala`, call.drama)]
              : []),
            narration(`chamado-${call.id}`, call.say),
          ],
        })),
        ...(meeting.follow && {
          follow: narration(`${id}-seguir`, meeting.follow),
        }),
        closing: narration(`${id}-fecho`, meeting.closing),
      };
    },
    /** Depois de um toque; `complete` acrescenta o fecho da atividade. */
    tapLines(scene: Scene, hotspot: Touch, complete: boolean): NarrationLine[] {
      const lines = hotspot.say ? [narration(hotspot.id, hotspot.say)] : [];
      if (complete && scene.activity) {
        lines.push(narration(`${scene.id}-fim`, scene.activity.done));
      }
      return lines;
    },
    gameIntro: (game: Game) =>
      narration(`${game.id}-instrucao`, game.instruction),
    gameRight: (game: Game) => narration(`${game.id}-certo`, game.right),
    gameDone: (game: Game) => narration(`${game.id}-fim`, game.done),
    /** O nome de cada fase, falado no mapa. */
    phaseLine: (index: number, title: string) =>
      narration(`fase-${index + 1}`, `Fase ${index + 1}. ${title}.`),
    celebrationLine: (index: number, text: string) =>
      narration(`festa-${index + 1}`, text),
    /** Na coleção, o que ainda está fechado diz onde se abre. */
    closedGiftLine: (gift: Gift) =>
      narration(
        `presente-fase-${gift.phase}`,
        `Este presente ainda está fechado. Ele abre na fase ${gift.phase}.`,
      ),
    characterLine: (person: Character) =>
      narration(`pessoa-${person.id}`, person.say),
    promptLine: (q: QuizQuestion) => narration(`quiz-${q.id}`, q.prompt),
    rightLine: (q: QuizQuestion) => narration(`quiz-${q.id}-certo`, q.right),
    optionLine: (o: QuizOption) => narration(`quiz-op-${o.id}`, o.say),
  };
}

export type Voice = ReturnType<typeof makeVoice>;

// As falas comuns não citam ninguém: todas as histórias usam as mesmas, com o
// áudio em audio/noe.
const common = makeVoice();

/**
 * Fecha a narração que antecede um botão de seguir em frente. Só é tocada, não
 * escrita: o desenho da mão a acompanha.
 */
export const cueLine = common.narration(
  'toque-mao',
  'Agora toque no botão com a mãozinha.',
);

/**
 * Pede o toque nas cenas sem atividade escrita, de Noé, quando a história acaba
 * antes. Também só falada. O áudio fica com o de Moisés, para não mexer nas
 * gravações de Noé; o texto entra no documento e no código de Noé.
 */
export const touchLine = makeVoice('moises').narration(
  'toque-desenho',
  'Agora toque no círculo branco.',
);

/** Textos do mapa de fases. */
export const levelMap = {
  instruction: common.narration(
    'mapa-instrucao',
    'Toque em um número para jogar. Cada fase concluída abre o próximo lugar.',
  ),
  locked: common.narration(
    'mapa-trancada',
    'Este lugar ainda está fechado. Jogue a fase anterior primeiro.',
  ),
  giftLocked: common.narration(
    'presente-fechado',
    'Este presente ainda está fechado.',
  ),
};

export const collectionLine = common.narration(
  'presentes-instrucao',
  'Estes são os seus presentes da história. Toque em um deles.',
);

export const almostLine = common.narration(
  'quiz-quase',
  'Quase! Tente de novo.',
);
export const showLine = common.narration(
  'quiz-olhe',
  'Olhe! É este aqui. Toque nele.',
);

/** O desenho de montar, num quadro de 300 x 200: três lugares por linha. */
export interface PuzzlePicture {
  /** O nome da tela. */
  title: string;
  ground: string;
  /** Onde o chão começa, de 0 a 200. */
  horizon: number;
  /** Desenho, centro (x, y) e tamanho. */
  sprites: [ArtName, number, number, number][];
}

/** Enfeites do mapa: x, y, desenho e tamanho. */
export type Deco = [number, number, ArtName, number][];

/** Os desenhos que a tela usa. Ficam fora do texto que o revisor lê. */
export interface EpisodeLook {
  /** Quem anda no mapa. */
  walker: ArtName;
  /** Os enfeites do mapa, no lugar dos que vêm com o caminho. */
  deco?: { portrait: Deco; landscape: Deco };
  /** O fim do caminho. */
  goal: { art: ArtName; size: number };
  /** O cartão de cada fase. */
  parties: ArtName[];
  gifts: Record<string, ArtName>;
  puzzle?: PuzzlePicture;
  /** Cenas sem atividade escrita: quantos toques, sem fala, elas pedem. */
  touches?: Partial<Record<string, number>>;
}

export interface Episode extends Pick<
  Voice,
  | 'introLines'
  | 'tapLines'
  | 'gameIntro'
  | 'gameRight'
  | 'gameDone'
  | 'promptLine'
  | 'rightLine'
  | 'optionLine'
  | 'closedGiftLine'
> {
  id: StoryId;
  story: Omit<Story, 'scenes'> & { scenes: Scene[] };
  /**
   * Notas de sensibilidade que o adulto precisa ler antes: aparecem na
   * orientação e em "Para o adulto". Ficam fora de `story`, para o código do
   * texto não mudar.
   */
  adultNotes?: string[];
  /** O nome, dito ao abrir o mapa e ao trocar de história. */
  nameLine: NarrationLine;
  /** Ao abrir "Histórias". */
  storyLine: NarrationLine;
  /** Ao abrir "Pessoas". */
  peopleLine: NarrationLine;
  characterLine: (id: string) => NarrationLine;
  celebrations: Celebration[];
  gifts: Gift[];
  /** De onde o jogo de pares sorteia três. */
  cards: MemoryCard[];
  questionsOf: (phase: number) => QuizQuestion[];
  phaseLine: (index: number) => NarrationLine;
  celebrationLine: (index: number) => NarrationLine;
  gatherOf: (scene: Scene) => Gather | undefined;
  look: EpisodeLook;
}
