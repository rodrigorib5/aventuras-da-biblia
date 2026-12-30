/**
 * Episódio "Moisés e o êxodo" (Êxodo 1–14). O estado editorial fica em
 * moises-review.ts, que só um revisor humano muda. Tudo é paráfrase: não há
 * falas bíblicas nem citações, e Deus nunca é desenhado.
 */
import {
  makeVoice,
  touchLine,
  type Celebration,
  type Character,
  type Gift,
  type MemoryCard,
  type NarrationLine,
  type Scene,
  type StoryId,
} from './episode.ts';
import { moisesReview } from './moises-review.ts';

export type MoisesSceneId =
  'bebe' | 'sarca' | 'farao' | 'pragas' | 'pascoa' | 'saida' | 'mar';

export interface MoisesScene extends Scene {
  id: MoisesSceneId;
}

export const moisesStory = {
  id: 'moises-e-o-exodo',
  title: 'Moisés e o êxodo',
  review: moisesReview,
  contentVersion: 1,
  period: 'O povo de Israel no Egito e a sua saída (Êxodo 1–14)',
  characters: [
    {
      id: 'moises',
      name: 'Moisés',
      say: 'Moisés nasceu em uma família do povo de Israel. Ele disse que não sabia falar bem, mas Deus prometeu ajudá-lo e o mandou tirar o povo do Egito.',
      references: ['Êxodo 2.1–10', 'Êxodo 3.10', 'Êxodo 4.10–12'],
    },
    {
      id: 'arao',
      name: 'Arão',
      say: 'Arão, irmão de Moisés. Deus o mandou ajudar Moisés e falar por ele ao povo.',
      references: ['Êxodo 4.14–16, 27–30'],
    },
    {
      id: 'miria',
      name: 'Miriã',
      say: 'Miriã, irmã de Moisés e de Arão. Ela deve ser a irmã que ficou olhando o cesto no rio.',
      references: ['Êxodo 2.4, 7–8', 'Êxodo 15.20', 'Números 26.59'],
    },
    {
      id: 'joquebede',
      name: 'Joquebede, mãe de Moisés',
      say: 'Joquebede, mãe de Moisés. Ela escondeu o bebê por três meses e depois fez um cesto para ele.',
      references: ['Êxodo 2.1–3', 'Êxodo 6.20', 'Hebreus 11.23'],
    },
    {
      id: 'filha-farao',
      name: 'A filha do faraó',
      say: 'A filha do faraó. Ela achou o bebê no rio, teve pena dele e o adotou como filho. A Bíblia não diz o nome dela.',
      references: ['Êxodo 2.5–10'],
    },
    {
      id: 'farao',
      name: 'O faraó',
      say: 'O faraó era o rei do Egito. Um faraó fez o povo de Israel trabalhar como escravo. Outro, depois dele, não quis deixar o povo ir. A Bíblia não diz o nome deles.',
      references: ['Êxodo 1.8–14', 'Êxodo 2.23', 'Êxodo 5.1–2'],
    },
  ] satisfies Character[] as Character[],
  biblicalReferences: ['Êxodo 1–14'],
  summary:
    'Os descendentes de Israel viviam no Egito, e um novo rei os fez escravos e mandou matar os meninos recém-nascidos (Êxodo 1.8–22). Moisés foi guardado em um cesto e criado pela filha do faraó (2.1–10). Já adulto, fugiu para Midiã (2.11–22). Deus ouviu o clamor do povo, lembrou-se da sua aliança e chamou Moisés de dentro do arbusto em chamas (2.23 – 4.17). O faraó não deixou o povo ir, e Deus julgou o Egito com pragas (5 – 10). Na última, morreram os primogênitos, mas o Senhor passou por cima das casas marcadas com o sangue do cordeiro (11 – 12). O povo saiu, guiado pela nuvem e pelo fogo (12.37 – 13.22). O Senhor abriu o mar, o povo passou em terra seca, e o exército egípcio morreu nas águas (14).',
  learningGoal:
    'A criança ouve que Deus ouve o seu povo, julga o mal, salva pelo sangue do cordeiro, que aponta para Jesus, e conduz quem ele salvou.',
  theologicalTheme: 'Deus ouve, liberta e conduz seu povo',
  vocabulary: [
    {
      word: 'êxodo',
      meaning: 'Saída. É o nome do livro da Bíblia que conta esta história.',
    },
    { word: 'faraó', meaning: 'O rei do Egito (Êxodo 1.8; 5.1).' },
    {
      word: 'escravo',
      meaning:
        'Uma pessoa obrigada a trabalhar para outra, sem poder ir embora (Êxodo 1.13–14).',
    },
    {
      word: 'santo',
      meaning: 'Separado e puro. Ninguém é santo como Deus (Êxodo 3.5).',
    },
    {
      word: 'praga',
      meaning: 'Um castigo que Deus mandou sobre o Egito (Êxodo 9.14).',
    },
    {
      word: 'Páscoa',
      meaning:
        'A refeição que lembra a noite em que o Senhor passou por cima das casas marcadas (Êxodo 12.11–14, 26–27).',
    },
    { word: 'cordeiro', meaning: 'O filhote da ovelha (Êxodo 12.3–5).' },
    {
      word: 'fermento',
      meaning: 'O que faz a massa do pão crescer (Êxodo 12.39).',
    },
  ],
  sensitivityNotes: [
    'A ordem contra os meninos (Êxodo 1.22), a morte dos filhos mais velhos (12.29–30) e a morte dos egípcios no mar (14.27–28) são ditas em poucas palavras, sem imagem. Elas não devem virar ameaça para a criança.',
    'As pragas não têm jogo, de propósito: a criança só acende a luz nas casas do povo de Israel (Êxodo 10.22–23). Na Páscoa, ela marca a porta e prepara a saída, com calma (Êxodo 12.7, 11).',
    'Buscar as pessoas, chamar os animais, montar o desenho e achar os pares são brincadeiras: o texto não conta que Moisés foi buscar cada um.',
    'Ficaram fora da narração: as parteiras (Êxodo 1.15–21), a morte do egípcio (2.11–14), os sinais da vara (4.1–9; 7.8–13) e a circuncisão no caminho (4.24–26). O adulto encontra esses trechos ao ler com a criança.',
    'Deus não é desenhado. O arbusto em chamas, a nuvem e o fogo aparecem porque o texto fala deles.',
  ],
  parentNotes: [
    'O centro da história não é Moisés: é o Senhor, que ouve, julga, salva e conduz o seu povo (Êxodo 3.7–10; 14.30–31).',
    'O povo não foi guardado na Páscoa por ser melhor que os egípcios, mas pelo sangue do cordeiro, como Deus mandou (Êxodo 12.13). O Novo Testamento chama Cristo de nosso cordeiro pascal (1 Coríntios 5.7; João 1.29).',
    'O texto diz que o faraó endureceu o coração (Êxodo 8.15, 32) e que o Senhor o endureceu (Êxodo 4.21; 9.12). Não esconda nenhuma das duas partes: leia também Romanos 9.14–18.',
    'O texto conta que Deus separou a terra de Gósen, onde Israel morava, a partir da praga das moscas (Êxodo 8.22; 9.4, 26; 10.23).',
    'As mortes são juízo de Deus sobre um reino que escravizou o povo e matou crianças. Fale disso com seriedade, sem festejar.',
    'Os desenhos são ilustrativos. A aparência das pessoas e dos lugares não é informada dessa forma pelo texto bíblico.',
  ],
  /** Perguntas que só o adulto lê, para conversar com a Bíblia aberta. */
  talk: [
    {
      question: 'O que Deus fez quando ouviu o seu povo sofrendo?',
      reference: 'Êxodo 2.23–25; 3.7–8',
    },
    {
      question: 'O que Deus prometeu quando Moisés achou que não ia conseguir?',
      reference: 'Êxodo 3.11–12',
    },
    {
      question: 'Por que a porta das casas foi marcada?',
      reference: 'Êxodo 12.7, 13',
    },
    {
      question: 'Quem a Bíblia chama de nosso cordeiro da Páscoa?',
      reference: '1 Coríntios 5.7',
    },
    {
      question: 'Como Deus mostrava o caminho?',
      reference: 'Êxodo 13.21–22',
    },
    {
      question: 'Quem abriu o caminho no mar?',
      reference: 'Êxodo 14.21–22',
    },
  ],
  scenes: [
    {
      id: 'bebe',
      title: 'O bebê no cesto',
      reference: 'Êxodo 1.8 – 2.10',
      picture:
        'Um rio com plantas altas na beira e um cesto na água. A mãe, a irmã e a filha do faraó estão perto.',
      narratorText:
        'O povo de Israel vivia no Egito. O faraó, o rei de lá, fez o povo trabalhar como escravo. Ele até mandou jogar no rio os bebês meninos. Isso foi muito mau. Mas Deus cuidava do seu povo. Um menino nasceu, e a mãe dele o escondeu por três meses.',
      activity: {
        instruction: 'Toque no círculo branco e acompanhe o bebê.',
        order: 'sequencia',
        hotspots: [
          {
            id: 'cesto-1',
            say: 'A mãe fez um cesto que não deixava entrar água. Pôs o bebê dentro e deixou o cesto entre as plantas, na beira do rio.',
          },
          { id: 'cesto-2', say: 'A irmã do bebê ficou de longe, olhando.' },
          {
            id: 'cesto-3',
            say: 'A filha do faraó achou o cesto. O bebê chorava, e ela teve pena dele.',
          },
          {
            id: 'cesto-4',
            say: 'A irmã chamou a própria mãe do bebê para cuidar dele. Quando ele ficou maior, a filha do faraó o adotou como filho.',
          },
        ],
        done: 'Ela deu a ele o nome de Moisés.',
      },
    },
    {
      id: 'sarca',
      title: 'O arbusto que não se queimava',
      reference: 'Êxodo 2.11 – 4.17',
      picture:
        'Moisés com ovelhas perto de um monte. Um arbusto está em chamas, com as folhas verdes.',
      narratorText:
        'Moisés cresceu. O faraó queria matá-lo, e ele fugiu para longe, para a terra de Midiã. Lá, ele se casou e cuidava de ovelhas. No Egito, o povo sofria e pedia socorro. Deus ouviu e se lembrou da promessa que tinha feito.',
      activity: {
        instruction: 'Toque nas ovelhas, depois no arbusto e nas sandálias.',
        order: 'sequencia',
        hotspots: [
          {
            id: 'ovelhas',
            say: 'Moisés levou as ovelhas até o monte de Deus, chamado Horebe.',
          },
          {
            id: 'arbusto',
            say: 'O arbusto pegava fogo, mas não se queimava! Dali, Deus chamou Moisés pelo nome.',
          },
          {
            id: 'sandalias',
            say: 'Deus mandou Moisés tirar as sandálias, porque aquele lugar era santo.',
          },
        ],
        done: 'Deus viu o sofrimento do seu povo e mandou Moisés tirar o povo do Egito. Moisés achou que não ia conseguir, mas Deus prometeu estar com ele.',
      },
      game: {
        id: 'monte-arbusto',
        type: 'puzzle',
        reference: 'Êxodo 3.1–5',
        instruction:
          'Vamos montar o desenho! Onde fica esta peça? Toque no lugar dela.',
        right: 'Isso! Encaixou.',
        done: 'Muito bem! Você montou o desenho. Deus falou com Moisés no monte.',
      },
    },
    {
      id: 'farao',
      title: 'Diante do faraó',
      reference: 'Êxodo 4.27 – 6.8',
      picture:
        'Um caminho até o palácio do faraó. Moisés está perto de Arão e de líderes do povo de Israel.',
      narratorText:
        'Deus mandou Arão, o irmão, ao encontro de Moisés. Moisés contou a ele tudo o que o Senhor tinha dito. No Egito, os dois juntaram os líderes do povo de Israel.',
      meeting: {
        say: {
          characterId: 'moises',
          kind: 'dramatization',
          text: 'Venham! Temos uma coisa para contar.',
        },
        instruction:
          'Toque em cada pessoa para Moisés ir buscá-la. Toque no chão para andar.',
        people: [
          { id: 'busca-arao', say: 'Arão, irmão de Moisés, vai junto.' },
          { id: 'busca-lider-1', say: 'Um líder do povo de Israel.' },
          { id: 'busca-lider-2', say: 'Outro líder do povo.' },
          { id: 'busca-lider-3', say: 'Mais um líder veio ouvir.' },
        ],
        gathered:
          'Arão contou ao povo tudo o que Deus tinha dito. O povo creu, se curvou e adorou a Deus.',
        gatheredSay: {
          characterId: 'moises',
          kind: 'dramatization',
          text: 'Arão, agora vamos falar com o faraó.',
        },
        gatheredInstruction: 'Toque no palácio para eles irem até lá.',
        callsLabel: 'Seguir a história',
        calls: [
          {
            id: 'palacio',
            label: 'Palácio',
            art: 'palacio',
            say: 'Moisés e Arão foram falar com o faraó.',
          },
        ],
        closing:
          'Eles disseram que o Senhor mandava deixar o povo ir. O faraó não quis obedecer e fez o povo trabalhar ainda mais. Mas Deus prometeu a Moisés que ia tirar o seu povo do Egito.',
      },
    },
    {
      id: 'pragas',
      title: 'Deus mostra que é o Senhor',
      reference: 'Êxodo 7.14 – 10.29',
      picture:
        'O Egito sob um céu escuro. De um lado, casas apagadas; do outro, as casas do povo de Israel, onde a luz se acende.',
      narratorText:
        'O faraó continuou dizendo não. Então Deus mandou pragas sobre o Egito, para mostrar que ele é o Senhor. A água do rio virou sangue. Vieram rãs, piolhos, moscas, doenças, chuva de pedras, gafanhotos e escuridão. As pessoas sofreram, e isso é muito sério.',
      // Só a luz do povo de Israel se toca: nada do que é praga responde.
      activity: {
        instruction: 'Toque em cada casa do povo de Israel para acender a luz.',
        order: 'sequencia',
        hotspots: [
          { id: 'luz-1', say: 'No Egito, a escuridão durou três dias.' },
          { id: 'luz-2', say: 'Mas nas casas do povo de Israel havia luz.' },
          { id: 'luz-3', say: 'Deus guardou a terra onde o seu povo morava.' },
        ],
        done: 'Mesmo assim, o faraó não obedeceu.',
      },
    },
    {
      id: 'pascoa',
      title: 'A Páscoa',
      reference: 'Êxodo 11.1 – 12.30',
      picture:
        'Uma família dentro de casa, à noite, com pão na mesa. Todos estão prontos para viajar.',
      narratorText:
        'Deus avisou que viria a última praga, a mais triste: no Egito, o filho mais velho de cada casa ia morrer. Mas Deus ensinou ao seu povo como ser guardado. Cada família sacrificou um cordeiro sem defeito.',
      activity: {
        instruction:
          'Toque na porta para marcar. Depois, no pão, nas sandálias e no cajado.',
        order: 'sequencia',
        hotspots: [
          {
            id: 'pascoa-porta',
            say: 'A família marcou a porta com o sangue do cordeiro, como Deus mandou.',
          },
          {
            id: 'pascoa-pao',
            say: 'Pão sem fermento! Não dava tempo de esperar a massa crescer.',
          },
          {
            id: 'pascoa-sandalias',
            say: 'Sandálias nos pés! Deus mandou comer já pronto para sair.',
          },
          {
            id: 'pascoa-cajado',
            say: 'O cajado na mão! Eles iam partir logo.',
          },
        ],
        done: 'À meia-noite, os filhos mais velhos do Egito morreram. Foi o juízo de Deus, e isso é muito sério. O Senhor passou por cima das casas marcadas com o sangue e as guardou. A Bíblia diz que Jesus é o nosso cordeiro da Páscoa: ele morreu para salvar o seu povo do pecado.',
      },
    },
    {
      id: 'saida',
      title: 'A saída do Egito',
      reference: 'Êxodo 12.31–42; 13.17–22',
      picture:
        'Um caminho saindo da cidade. Moisés está perto de pessoas do povo, prontas para viajar.',
      narratorText:
        'Naquela noite, o faraó mandou o povo ir embora. Depois de muitos anos, o povo de Israel ia sair do Egito! Era muita gente: homens, mulheres e crianças, com ovelhas e bois.',
      meeting: {
        say: {
          characterId: 'moises',
          kind: 'dramatization',
          text: 'Venham todos! É hora de partir.',
        },
        instruction:
          'Toque em cada pessoa para Moisés ir buscá-la. Toque no chão para andar.',
        people: [
          { id: 'saida-arao', say: 'Arão vai junto.' },
          { id: 'saida-miria', say: 'Miriã, irmã de Moisés.' },
          { id: 'saida-mae', say: 'Uma mãe com o seu bebê.' },
          { id: 'saida-avo', say: 'Um avô com o seu cajado.' },
          { id: 'saida-outro', say: 'Gente de outros povos também foi.' },
        ],
        gathered:
          'O povo levou a massa do pão, ainda sem fermento, e também roupas, prata e ouro.',
        gatheredSay: {
          characterId: 'moises',
          kind: 'dramatization',
          text: 'Você me ajuda a chamar os animais?',
        },
        gatheredInstruction: 'Toque nos botões para chamar cada animal.',
        callsLabel: 'Chamar os animais (brincadeira)',
        calls: [
          {
            id: 'ovelhas',
            label: 'Ovelhas',
            art: 'ovelha',
            drama: {
              characterId: 'moises',
              kind: 'dramatization',
              text: 'Venham, ovelhas!',
            },
            say: 'Lá vêm as ovelhas!',
          },
          {
            id: 'bois',
            label: 'Bois',
            art: 'boi',
            drama: {
              characterId: 'moises',
              kind: 'dramatization',
              text: 'Venham, bois!',
            },
            say: 'Lá vêm os bois!',
          },
          {
            id: 'cabras',
            label: 'Cabras',
            art: 'cabra',
            drama: {
              characterId: 'moises',
              kind: 'dramatization',
              text: 'Venham, cabras!',
            },
            say: 'Lá vêm as cabras!',
          },
        ],
        follow: 'Deus vai na frente. Toque no povo para seguir a coluna.',
        closing:
          'O Senhor ia na frente do povo para mostrar o caminho: de dia, em uma coluna de nuvem; de noite, em uma coluna de fogo.',
      },
      game: {
        id: 'pares-saida',
        type: 'memory',
        reference: 'Êxodo 12.34–38',
        instruction:
          'O povo saiu levando muitas coisas. Toque nas cartas e ache as figuras iguais.',
        right: 'Isso! Você achou o par.',
        done: 'Muito bem! Você achou todos os pares. Deus tirou o seu povo do Egito, como tinha prometido.',
      },
    },
    {
      id: 'mar',
      title: 'O caminho no mar',
      reference: 'Êxodo 14',
      picture:
        'Moisés na beira do mar, com o cajado, e o povo de Israel atrás dele.',
      narratorText:
        'O faraó mudou de ideia e foi atrás do povo com o seu exército. Na beira do mar, o povo teve muito medo. Moisés disse que o Senhor ia salvá-los. E Deus mandou Moisés estender a mão sobre o mar.',
      // Nenhum toque faz o mar voltar: ele volta sozinho, na cena.
      activity: {
        instruction: 'Toque em Moisés. Depois, toque no povo para atravessar.',
        order: 'sequencia',
        hotspots: [
          {
            id: 'mar-mao',
            say: 'Moisés estendeu a mão. O Senhor fez soprar um vento forte a noite toda, e as águas se dividiram.',
          },
          {
            id: 'mar-meio',
            say: 'O povo entrou no meio do mar, pisando em terra seca.',
          },
          {
            id: 'mar-margem',
            say: 'As águas eram como um muro, dos dois lados. Todo o povo passou!',
          },
        ],
        done: 'Os egípcios foram atrás, e o Senhor fez o mar voltar. O exército do faraó morreu ali. Foi o juízo de Deus, e isso é muito sério. Naquele dia, o Senhor salvou o seu povo, e o povo creu nele.',
      },
    },
  ] satisfies MoisesScene[] as MoisesScene[],
};

const voice = makeVoice('moises', 'Moisés');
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
  voice.phaseLine(index, moisesStory.scenes[index].title);

/** `sober`: partes sobre o juízo se concluem sem festa. */
export const celebrations: Celebration[] = [
  {
    sober: true,
    text: 'Você ouviu esta parte da história. Deus guardou o bebê Moisés.',
  },
  {
    sober: false,
    text: 'Muito bem! Deus chamou Moisés e prometeu estar com ele.',
  },
  {
    sober: false,
    text: 'Muito bem! Moisés e Arão disseram ao faraó o que Deus mandou.',
  },
  {
    sober: true,
    text: 'Você ouviu uma parte muito séria da história. Deus é o Senhor.',
  },
  {
    sober: true,
    text: 'Você ouviu uma parte muito séria da história. O Senhor guardou as casas marcadas com o sangue do cordeiro.',
  },
  {
    sober: false,
    text: 'Muito bem! O povo saiu do Egito, e Deus foi na frente.',
  },
  // O fim fala do juízo: sem festa. A alegria de concluir vem no presente.
  {
    sober: true,
    text: 'Você chegou ao fim da história. Deus ouviu, libertou e conduziu o seu povo.',
  },
];

export const celebrationLine = (index: number) =>
  voice.celebrationLine(index, celebrations[index].text);

export const gifts: Gift[] = [
  {
    id: 'cesto',
    afterPhase: 1,
    phase: 1,
    name: 'O cesto',
    line: voice.narration(
      'presente-cesto',
      'Um presente: o cesto que guardou o bebê Moisés no rio.',
    ),
  },
  {
    id: 'arbusto',
    afterGame: 'monte-arbusto',
    phase: 2,
    name: 'O arbusto em chamas',
    line: voice.narration(
      'presente-arbusto',
      'Um presente: o arbusto que pegava fogo e não se queimava.',
    ),
  },
  {
    id: 'pao',
    afterGame: 'pares-saida',
    phase: 6,
    name: 'O pão sem fermento',
    line: voice.narration(
      'presente-pao',
      'Um presente: o pão sem fermento que o povo levou na viagem.',
    ),
  },
  {
    id: 'mar',
    afterPhase: 7,
    phase: 7,
    name: 'O caminho no mar',
    line: voice.narration(
      'presente-mar',
      'Um presente: o caminho seco que Deus abriu no mar.',
    ),
  },
];

const card = (
  id: string,
  art: MemoryCard['art'],
  name: string,
  sound: string,
): MemoryCard => ({
  id,
  art,
  sound,
  line: voice.narration(`carta-${id}`, name),
});

/** Os pares da fase 6: o que o povo levou (Êxodo 12.34–38). */
export const cards: MemoryCard[] = [
  card('pao', 'pao', 'Pão', 'par'),
  card('ovelha', 'ovelha', 'Ovelha', 'ovelha'),
  card('boi', 'boi', 'Boi', 'boi'),
  card('roupa', 'roupa', 'Roupa', 'par'),
  card('jarro-prata', 'jarroPrata', 'Jarro de prata', 'par'),
];

/**
 * O nome de cada história, dito ao abrir o mapa dela. Só falado. O de Noé mora
 * aqui porque em noe.ts uma fala nova mudaria o código do texto revisado.
 */
export const nameLines: Record<StoryId, NarrationLine> = {
  noe: voice.narration('nome-noe', 'Noé e a arca.'),
  moises: voice.narration('nome-moises', 'Moisés e o êxodo.'),
};

/** Ao abrir "Histórias". */
export const storyLine = voice.narration(
  'historia-moises',
  'Moisés e o êxodo. Deus ouviu o seu povo, tirou-o do Egito e abriu um caminho no mar.',
);

/** Ao abrir "Pessoas". */
export const peopleLine = voice.narration(
  'pessoas-instrucao',
  'Estas são as pessoas da história de Moisés. Toque em cada uma para conhecer.',
);

export const characterLine = (id: string) =>
  voice.characterLine(
    moisesStory.characters.find((person) => person.id === id)!,
  );

/**
 * Os trechos deste episódio, para o gerador de áudio e para os testes. As falas
 * comuns ficam de fora: já estão em audio/noe.
 */
export function allLines(): NarrationLine[] {
  const shared = [
    ...moisesStory.scenes.map((_, i) => phaseLine(i)),
    ...celebrations.map((_, i) => celebrationLine(i)),
    ...gifts.map((gift) => gift.line),
    ...cards.map((card) => card.line),
    touchLine,
    ...Object.values(nameLines),
    storyLine,
    peopleLine,
    ...moisesStory.characters.map((person) => characterLine(person.id)),
    // Dois presentes da mesma fase dizem a mesma frase, em um só arquivo.
    ...new Map(
      gifts.map(closedGiftLine).map((line) => [line.id, line]),
    ).values(),
  ];
  const scenes = moisesStory.scenes.flatMap((scene: Scene) => {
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
