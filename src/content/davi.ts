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

export type DaviSceneId =
  'pastor' | 'golias' | 'saul' | 'rei' | 'perdao' | 'materiais' | 'templo';

export interface DaviScene extends Scene {
  id: DaviSceneId;
}

// A "Nota para o adulto" do roteiro, palavra por palavra.
const PHASE5_NOTE =
  'A fase 5 fala de pecado grave e de duas mortes, em poucas palavras. Fique junto, deixe a criança perguntar e mostre que Deus leva o pecado a sério e perdoa quem se arrepende.';
const DEATH_NOTE =
  'A Bíblia liga a morte do filho ao pecado de Davi (2 Samuel 12.13–14). Isso não quer dizer que toda doença ou morte seja castigo (João 9.1–3). Se a criança perguntar, diga isso com calma.';
const URIAS_NOTE =
  'O nome de Urias e o modo como ele morreu ficaram fora da narração. O adulto encontra em 2 Samuel 11.';

/** As notas que o adulto lê na orientação e em "Para o adulto". */
export const adultNotes = [PHASE5_NOTE, DEATH_NOTE, URIAS_NOTE];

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
    {
      id: 'nata',
      name: 'Natã',
      say: 'Natã era um profeta. Deus o mandou mostrar a Davi o seu pecado.',
      references: ['2 Samuel 12.1–13'],
    },
    {
      id: 'salomao',
      name: 'Salomão',
      say: 'Salomão, filho de Davi e de Bate-Seba. Ele foi rei depois de Davi e construiu o templo.',
      references: ['2 Samuel 12.24', '1 Reis 6.1'],
    },
  ] satisfies Character[],
  biblicalReferences: ['1 Samuel 16 a 1 Reis 8'],
  summary:
    'Deus mandou o profeta Samuel à casa de Jessé, e Davi, o filho mais novo, foi escolhido para ser rei (1 Samuel 16.1–13). Davi confiou no Senhor diante de Golias, fugiu de Saul e se tornou rei (1 Samuel 17 – 24; 2 Samuel 5). Ele pecou, se arrependeu e Deus o perdoou (2 Samuel 11 – 12). Deus prometeu um Rei da família dele para sempre, e Salomão, seu filho, construiu o templo (2 Samuel 7.12–16; 1 Reis 6).',
  learningGoal:
    'A criança ouve que Deus escolhe, perdoa quem se arrepende e cumpre o que promete, e que Jesus é o Rei para sempre.',
  theologicalTheme: 'Deus escolhe, perdoa e cumpre o que promete',
  vocabulary: [
    {
      word: 'ungir',
      meaning:
        'Derramar óleo na cabeça de alguém, para mostrar que Deus o escolheu (1 Samuel 16.13).',
    },
    {
      word: 'profeta',
      meaning:
        'Uma pessoa que dizia ao povo o que Deus mandava (1 Samuel 3.20).',
    },
    {
      word: 'funda',
      meaning:
        'Duas tiras com uma bolsinha de couro, para atirar pedras (1 Samuel 17.40).',
    },
    {
      word: 'arca da aliança',
      meaning:
        'Uma caixa coberta de ouro, que lembrava que Deus estava com o seu povo (Êxodo 25.10–22).',
    },
    {
      word: 'arrepender-se',
      meaning:
        'Ficar triste por ter feito o mal, pedir perdão a Deus e querer mudar (Salmo 51).',
    },
    {
      word: 'consequência',
      meaning:
        'O que acontece depois por causa do que se fez (2 Samuel 12.10–14).',
    },
    {
      word: 'templo',
      meaning:
        'A casa de Deus em Jerusalém, onde o povo o adorava. Deus é maior que qualquer casa (1 Reis 8.27).',
    },
  ],
  sensitivityNotes: [
    PHASE5_NOTE,
    'Juntar as ovelhas e achar Davi são brincadeiras: o texto não conta que alguém precisou procurá-lo entre os irmãos, e sim que Jessé mandou buscá-lo no pasto (1 Samuel 16.11–12).',
    'Deus não é desenhado.',
    DEATH_NOTE,
    URIAS_NOTE,
  ],
  parentNotes: [
    'O centro da história não é Davi: é o Senhor e a sua promessa de um Rei para sempre, que se cumpre em Jesus (2 Samuel 7.12–16; Lucas 1.32–33).',
    'Davi não foi escolhido pela aparência nem pela força. Evite ensinar que Deus escolhe quem é melhor (1 Samuel 16.7).',
    'O perdão vem da graça de Deus: Davi não o mereceu (Salmo 51; Romanos 4.6–8).',
    'As mortes são ditas em poucas palavras e não são desenhadas.',
    'Separar materiais, tocar instrumentos e montar são brincadeiras, e não fatos do texto.',
    'Os desenhos são ilustrativos. A aparência das pessoas, dos lugares e do templo não é informada dessa forma pelo texto bíblico.',
  ],
  /** Perguntas que só o adulto lê, para conversar com a Bíblia aberta. */
  talk: [
    {
      question: 'O que Deus olha, além do que aparece por fora?',
      reference: '1 Samuel 16.7',
    },
    {
      question: 'O que Davi disse quando Natã mostrou o seu pecado?',
      reference: '2 Samuel 12.13',
    },
    {
      question: 'Que promessa Deus fez a Davi sobre a sua família?',
      reference: '2 Samuel 7.12–16',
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
    // Sem brincadeira, jogo, desafio ou presente: é a parte do pecado e de duas
    // mortes, que se ouve com calma (D-02). Os dois toques só viram a página.
    {
      id: 'perdao',
      title: 'O pecado e o perdão',
      reference: '2 Samuel 11 – 12; Salmo 51',
      picture:
        'Uma sala vazia do palácio, com pouca luz. Só estão ali o profeta Natã e Davi.',
      narratorText:
        'Davi fez uma coisa muito errada. Ele tomou para si a esposa de outro homem, e fez com que esse homem morresse.',
      activity: {
        instruction: 'Toque em Natã, e depois em Davi, com calma.',
        order: 'sequencia',
        hotspots: [
          {
            id: 'perdao-nata',
            say: 'Deus mandou o profeta Natã mostrar a Davi o seu pecado.',
          },
          {
            id: 'perdao-davi',
            say: 'Davi se arrependeu e pediu perdão. Deus o perdoou. Mesmo perdoado, houve consequências: o filho que nasceu ficou doente e morreu. Davi ficou muito triste, e depois adorou a Deus.',
          },
        ],
        done: 'Deus é santo e cheio de misericórdia. Depois, Davi e Bate-Seba tiveram outro filho: Salomão.',
      },
    },
    {
      id: 'materiais',
      title: 'Preparando o templo',
      reference: '1 Crônicas 22.6–16; 28 – 29',
      picture:
        'Um pátio em Jerusalém. O rei Davi, já idoso, o seu filho Salomão e o povo, que traz ouro, prata, pedras e madeira com alegria.',
      narratorText:
        'Davi queria fazer uma casa para Deus. Mas Deus disse que o filho dele é que ia construir. Davi obedeceu. Ele juntou ouro, prata, pedras e madeira.',
      activity: {
        instruction: 'Toque em cada material para separar.',
        order: 'qualquer',
        hotspots: [
          { id: 'materiais-ouro', say: 'Ouro!' },
          { id: 'materiais-prata', say: 'Prata!' },
          { id: 'materiais-pedras', say: 'Pedras!' },
          { id: 'materiais-madeira', say: 'Madeira!' },
        ],
        done: 'O povo também deu com alegria.',
      },
      game: {
        id: 'monte-templo',
        type: 'puzzle',
        reference: '1 Crônicas 28.11–12',
        instruction: 'Davi deu a Salomão o desenho do templo. Monte o desenho.',
        right: 'Isso! Encaixou.',
        done: 'Muito bem! Você montou o desenho do templo.',
      },
    },
    // A morte de Davi é narrada e não desenhada: ele só está no começo.
    {
      id: 'templo',
      title: 'Salomão constrói o templo',
      reference: '1 Reis 2.1–10; 6; 8',
      picture:
        'Um lugar de obra em Jerusalém, com o rei Salomão e trabalhadores. No começo, o rei Davi, já idoso, fala com Salomão.',
      narratorText:
        'Davi ficou velho e disse a Salomão para obedecer ao Senhor. Depois, Davi morreu.',
      activity: {
        instruction: 'Toque para construir o templo.',
        order: 'sequencia',
        hotspots: [
          { id: 'templo-pedras', say: 'Primeiro, as pedras.' },
          { id: 'templo-paredes', say: 'Depois, as paredes.' },
          {
            id: 'templo-porta',
            say: 'O rei Salomão construiu o templo, como Deus tinha dito.',
          },
        ],
        done: 'Deus cumpre o que promete. Jesus, da família de Davi, é o Rei para sempre.',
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
  {
    sober: true,
    text: 'Você ouviu uma parte muito séria da história. Deus perdoa quem se arrepende.',
  },
  {
    sober: false,
    text: 'Muito bem! Davi e o povo juntaram tudo para a casa de Deus.',
  },
  {
    sober: false,
    text: 'Você chegou ao fim da história. Deus cumpre o que promete.',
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
  {
    id: 'templo',
    afterGame: 'monte-templo',
    phase: 6,
    name: 'O desenho do templo',
    line: voice.narration(
      'presente-templo',
      'Um presente: o desenho do templo, a casa de Deus.',
    ),
  },
  {
    id: 'coroa',
    afterPhase: 7,
    phase: 7,
    name: 'A coroa',
    line: voice.narration(
      'presente-coroa',
      'Um presente: a coroa. Ela lembra que Jesus é o Rei para sempre.',
    ),
  },
];

/** Davi não tem jogo de pares. */
export const cards: MemoryCard[] = [];

/** O nome, dito ao abrir o mapa. Só falado. */
export const nameLine = voice.narration('nome-davi', 'Davi, pastor e rei.');

/** Ao abrir "Histórias". */
export const storyLine = voice.narration(
  'historia-davi',
  'Davi, pastor e rei. Deus escolheu Davi, perdoou o seu pecado e prometeu um Rei para sempre: Jesus.',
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
