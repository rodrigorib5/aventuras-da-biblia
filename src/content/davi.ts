/**
 * Episódio "Davi, pastor e rei" (1 Samuel 16 a 1 Reis 8). O estado editorial
 * fica em davi-review.ts, que só um revisor humano muda. Tudo é paráfrase: não
 * há falas bíblicas nem citações, e Deus nunca é desenhado.
 */
import {
  makeVoice,
  type Celebration,
  type Character,
  type Gift,
  type MemoryCard,
  type NarrationLine,
  type Scene,
} from './episode.ts';
import { daviReview } from './davi-review.ts';

export type DaviSceneId = 'pastor' | 'golias' | 'saul' | 'rei';

export interface DaviScene extends Scene {
  id: DaviSceneId;
}

export const daviStory = {
  id: 'davi-pastor-e-rei',
  title: 'Davi, pastor e rei',
  review: daviReview,
  contentVersion: 1,
  period:
    'A vida de Davi e a construção do templo (1 Samuel 16 a 1 Reis 8)' as string,
  characters: [
    {
      id: 'davi',
      name: 'Davi',
      say: 'Davi cuidava das ovelhas do pai. Deus o escolheu para ser rei. Ele pecou, se arrependeu, e Deus o perdoou.',
      references: ['1 Samuel 16.11–13', '2 Samuel 5.3–4', '2 Samuel 12.13'],
    },
    {
      id: 'samuel',
      name: 'Samuel',
      say: 'Samuel era um profeta: ele dizia ao povo o que Deus mandava. Ele derramou óleo na cabeça de Davi.',
      references: ['1 Samuel 3.20', '1 Samuel 16.1, 13'],
    },
    {
      id: 'saul',
      name: 'Saul',
      say: 'Saul foi o primeiro rei de Israel. Ele não obedeceu a Deus e ficou com inveja de Davi.',
      references: ['1 Samuel 10.24', '1 Samuel 15.22–23', '1 Samuel 18.8–9'],
    },
    {
      id: 'jonatas',
      name: 'Jônatas',
      say: 'Jônatas era filho do rei Saul e grande amigo de Davi.',
      references: ['1 Samuel 18.1–4', '1 Samuel 20.42'],
    },
  ] satisfies Character[],
  biblicalReferences: ['1 Samuel 16 a 1 Reis 8'],
  summary:
    'Deus mandou o profeta Samuel à casa de Jessé para escolher um novo rei. O Senhor não olha só a aparência, mas o coração, e escolheu Davi, o filho mais novo, que cuidava das ovelhas (1 Samuel 16.1–13).',
  learningGoal:
    'A criança ouve que Deus escolhe quem ele quer e olha o coração, e não só o que aparece por fora.',
  theologicalTheme: 'Deus escolhe, perdoa e cumpre o que promete',
  vocabulary: [
    {
      word: 'profeta',
      meaning:
        'Uma pessoa que dizia ao povo o que Deus mandava (1 Samuel 3.20).',
    },
  ],
  sensitivityNotes: [
    // A "Nota para o adulto" do roteiro, palavra por palavra.
    'A fase 5 fala de pecado grave e de duas mortes, em poucas palavras. Fique junto, deixe a criança perguntar e mostre que Deus leva o pecado a sério e perdoa quem se arrepende.',
    'Juntar as ovelhas e achar Davi são brincadeiras: o texto não conta que alguém precisou procurá-lo entre os irmãos, e sim que Jessé mandou buscá-lo no pasto (1 Samuel 16.11–12).',
    'Deus não é desenhado.',
  ],
  parentNotes: [
    'O centro da história não é Davi: é o Senhor, que escolhe, perdoa e cumpre o que promete (1 Samuel 16.7, 12–13).',
    'Davi não foi escolhido pela aparência nem pela força. Evite ensinar que Deus escolhe quem é melhor (1 Samuel 16.7).',
    'Os desenhos são ilustrativos e provisórios. A aparência das pessoas e dos lugares não é informada dessa forma pelo texto bíblico.',
  ],
  /** Perguntas que só o adulto lê, para conversar com a Bíblia aberta. */
  talk: [
    {
      question: 'O que Deus olha, além do que aparece por fora?',
      reference: '1 Samuel 16.7',
    },
  ],
  scenes: [
    {
      id: 'pastor',
      title: 'O pastorzinho escolhido',
      reference: '1 Samuel 16.1–13',
      picture:
        'Um pasto ao lado da casa de Jessé, com ovelhas. A família, o profeta Samuel e um menino estão ali.',
      narratorText:
        'Davi era o filho mais novo de Jessé. Ele cuidava das ovelhas do pai.',
      activity: {
        instruction: 'Toque nas ovelhas para juntar o rebanho.',
        order: 'sequencia',
        // Depois das ovelhas, a fala pede outra coisa: a instrução escrita sai.
        instructionTaps: 3,
        hotspots: [
          { id: 'pastor-ovelha1', say: 'Uma ovelha.' },
          { id: 'pastor-ovelha2', say: 'Duas ovelhas.' },
          {
            id: 'pastor-ovelha3',
            say: 'Três ovelhas! Deus mandou o profeta Samuel à casa de Jessé, para escolher um novo rei. Os irmãos de Davi eram grandes e fortes. Mas Deus não olha só o que aparece por fora. Deus olha o coração. Onde está Davi? Toque nele.',
          },
          {
            id: 'pastor-davi',
            say: 'Samuel derramou óleo na cabeça de Davi.',
          },
        ],
        done: 'Deus o tinha escolhido.',
      },
    },
    {
      id: 'golias',
      title: 'Davi e Golias',
      reference: '1 Samuel 17',
      picture:
        'Um vale com um riacho. De um lado estão Davi e soldados de Israel; do outro, Golias, muito grande.',
      narratorText:
        'Golias era um soldado gigante. Ele zombava de Deus e do povo de Israel. Todos tinham medo. Davi confiou no Senhor.',
      activity: {
        instruction: 'Toque nas pedras do riacho.',
        order: 'sequencia',
        // Depois das cinco pedras, a fala pede a funda.
        instructionTaps: 5,
        hotspots: [
          { id: 'golias-pedra1', say: 'Uma pedra.' },
          { id: 'golias-pedra2', say: 'Duas.' },
          { id: 'golias-pedra3', say: 'Três.' },
          { id: 'golias-pedra4', say: 'Quatro.' },
          {
            id: 'golias-pedra5',
            say: 'Cinco! Davi pegou cinco pedras lisas no riacho e a sua funda. Agora toque na funda para girar.',
          },
          {
            // A queda é só narrada: a cena não desenha o golpe (D-02).
            id: 'golias-funda',
            say: 'A pedra acertou a testa de Golias, e ele caiu morto.',
          },
        ],
        done: 'A vitória era do Senhor.',
      },
    },
    {
      id: 'saul',
      title: 'Saul e Jônatas',
      reference: '1 Samuel 16.14–23; 18 – 24',
      picture:
        'O salão do rei Saul, com uma harpa grande, Davi e Jônatas. Depois, pedras e uma caverna, onde Davi se esconde, e Saul ao longe.',
      narratorText:
        'O rei Saul não obedeceu a Deus. Davi tocava harpa para ele se acalmar.',
      activity: {
        instruction: 'Toque nas cordas da harpa.',
        order: 'sequencia',
        // Depois das três cordas, a fala pede Jônatas.
        instructionTaps: 3,
        hotspots: [
          // As cordas só soam; a última diz o que tocar depois.
          { id: 'saul-corda1', sound: 'corda1' },
          { id: 'saul-corda2', sound: 'corda2' },
          { id: 'saul-corda3', sound: 'corda3', say: 'Toque em Jônatas.' },
          {
            id: 'saul-jonatas',
            say: 'Jônatas, filho de Saul, se tornou o grande amigo de Davi. Saul ficou com inveja e quis matar Davi. Davi precisou fugir. Ache a caverna e toque nela.',
          },
          {
            id: 'saul-caverna',
            say: 'Um dia Davi pôde ferir Saul, mas não fez isso.',
          },
        ],
        done: 'Ele esperou o tempo de Deus.',
      },
    },
    {
      id: 'rei',
      title: 'Davi é rei',
      reference: '2 Samuel 5 – 7',
      picture:
        'Um caminho de terra até Jerusalém, no alto. O rei Davi, o povo e os levitas, que levam a arca da aliança nos ombros, por varas.',
      narratorText:
        'Saul morreu numa batalha. Davi ficou triste. Depois, ele se tornou rei.',
      meeting: {
        say: {
          characterId: 'davi',
          kind: 'dramatization',
          text: 'Venham! Vamos cantar ao Senhor!',
        },
        instruction: 'Toque nas pessoas para chamar o povo.',
        people: [
          // A arca vai nos ombros deles, por varas (1 Crônicas 15.15).
          { id: 'rei-levitas', say: 'Os levitas carregavam a arca.' },
          { id: 'rei-mae', say: 'Uma mãe com o seu filho.' },
          { id: 'rei-avo', say: 'Um avô.' },
          { id: 'rei-menina', say: 'Uma menina.' },
        ],
        gathered:
          'Davi levou a arca da aliança para Jerusalém, com música e alegria.',
        gatheredSay: {
          characterId: 'davi',
          kind: 'dramatization',
          text: 'Você me ajuda a tocar?',
        },
        gatheredInstruction: 'Toque nos instrumentos.',
        callsLabel: 'Tocar os instrumentos',
        // 2 Samuel 6.5.
        calls: [
          {
            id: 'harpas',
            label: 'Harpas',
            art: 'harpa',
            say: 'As harpas tocaram!',
          },
          {
            id: 'tamborins',
            label: 'Tamborins',
            art: 'tamborim',
            say: 'Os tamborins tocaram!',
          },
          {
            id: 'cimbalos',
            label: 'Címbalos',
            art: 'cimbalos',
            say: 'Os címbalos tocaram!',
          },
        ],
        follow: 'Toque no povo para seguir até Jerusalém.',
        // A promessa é dita, e não desenhada.
        closing:
          'Deus prometeu a Davi um rei na sua família cujo reino não terá fim. Esse rei é Jesus.',
      },
    },
  ] satisfies DaviScene[] as DaviScene[],
};

// Com o falante, para uma fala encenada nunca sair como se fosse de Noé.
const voice = makeVoice('davi', 'Davi');
export const {
  introLines,
  tapLines,
  gameIntro,
  gameRight,
  gameDone,
  gatherOf,
  closedGiftLine,
} = voice;

export const phaseLine = (index: number) =>
  voice.phaseLine(index, daviStory.scenes[index].title);

/** `sober`: partes sobre o juízo se concluem sem festa. */
export const celebrations: Celebration[] = [
  {
    sober: false,
    text: 'Muito bem! Deus escolheu Davi, e Deus olha o coração.',
  },
  {
    sober: true,
    text: 'Você ouviu esta parte da história. A vitória era do Senhor.',
  },
  { sober: false, text: 'Muito bem! Davi esperou o tempo de Deus.' },
  {
    sober: false,
    text: 'Muito bem! A arca chegou a Jerusalém, com música e alegria.',
  },
];

export const celebrationLine = (index: number) =>
  voice.celebrationLine(index, celebrations[index].text);

export const gifts: Gift[] = [
  {
    id: 'ovelha',
    afterPhase: 1,
    phase: 1,
    name: 'A ovelha',
    line: voice.narration(
      'presente-ovelha',
      'Um presente: uma ovelha do rebanho que Davi cuidava.',
    ),
  },
  {
    id: 'harpa',
    afterPhase: 3,
    phase: 3,
    name: 'A harpa',
    line: voice.narration(
      'presente-harpa',
      'Um presente: a harpa que Davi tocava.',
    ),
    // O caminho tem dois lugares: a harpa fica só em "Presentes".
    trail: false,
  },
];

/** Davi não tem jogo de pares. */
export const cards: MemoryCard[] = [];

/** O nome, dito ao abrir o mapa. Só falado. */
export const nameLine = voice.narration('nome-davi', 'Davi, pastor e rei.');

/** Ao abrir "Histórias". */
export const storyLine = voice.narration(
  'historia-davi',
  'Davi, pastor e rei. Deus escolheu um pastorzinho para ser rei do seu povo.',
);

/** Ao abrir "Pessoas". */
export const peopleLine = voice.narration(
  'pessoas-instrucao',
  'Estas são as pessoas da história de Davi. Toque em cada uma para conhecer.',
);

export const characterLine = (id: string) =>
  voice.characterLine(daviStory.characters.find((person) => person.id === id)!);

/**
 * Os trechos deste episódio, para o gerador de áudio e para os testes. As falas
 * comuns ficam de fora: já estão em audio/noe.
 */
export function allLines(): NarrationLine[] {
  const shared = [
    ...daviStory.scenes.map((_, i) => phaseLine(i)),
    ...celebrations.map((_, i) => celebrationLine(i)),
    ...gifts.map((gift) => gift.line),
    ...cards.map((card) => card.line),
    nameLine,
    storyLine,
    peopleLine,
    ...daviStory.characters.map((person) => characterLine(person.id)),
    // Dois presentes da mesma fase dizem a mesma frase, em um só arquivo.
    ...new Map(
      gifts.map(closedGiftLine).map((line) => [line.id, line]),
    ).values(),
  ];
  const scenes = daviStory.scenes.flatMap((scene: Scene) => {
    const { activity, game } = scene;
    const gather = gatherOf(scene);
    return [
      ...introLines(scene),
      ...(gather
        ? [
            ...gather.people.map((person) => person.line),
            ...gather.gathered,
            ...gather.calls.flatMap((call) => call.lines),
            ...(gather.follow ? [gather.follow] : []),
            gather.closing,
          ]
        : []),
      ...(activity?.hotspots.flatMap((spot) => tapLines(scene, spot, false)) ??
        []),
      ...(activity ? [voice.narration(`${scene.id}-fim`, activity.done)] : []),
      ...(game ? [gameIntro(game), gameRight(game), gameDone(game)] : []),
    ];
  });
  return [...shared, ...scenes];
}
