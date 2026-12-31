/**
 * Episódio "Daniel, fiel a Deus" (Daniel 1 a 6). O estado editorial fica em
 * daniel-review.ts, que só um revisor humano muda. Tudo é paráfrase: não há
 * falas bíblicas nem citações, e Deus nunca é desenhado.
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
import { danielReview } from './daniel-review.ts';

export type DanielSceneId =
  'babilonia' | 'sonho' | 'fornalha' | 'parede' | 'oracao' | 'cova';

export interface DanielScene extends Scene {
  id: DanielSceneId;
}

// A "Nota para o adulto" do roteiro, palavra por palavra.
const ADULT_NOTE =
  'Daniel não foi salvo por ser forte, e sim porque Deus é fiel. Deus nem sempre livra do sofrimento (os três amigos disseram isso em Daniel 3.17-18). Ficam de fora da narração: os soldados mortos pelo fogo (3.22) e os acusadores e suas famílias lançados aos leões (6.24). Sobre o quarto homem na fornalha, a narração não afirma quem era.';

/** As notas que o adulto lê na orientação e em "Para o adulto". */
export const adultNotes = [ADULT_NOTE];

export const danielStory = {
  id: 'daniel-fiel-a-deus',
  title: 'Daniel, fiel a Deus',
  review: danielReview,
  contentVersion: 1,
  period: 'Daniel na Babilônia, longe de casa (Daniel 1 a 6)' as string,
  characters: [
    {
      id: 'daniel',
      name: 'Daniel',
      say: 'Daniel foi levado para a Babilônia quando era jovem. Ele continuou fiel a Deus e orava todos os dias.',
      references: ['Daniel 1.1–6', 'Daniel 6.10'],
    },
    {
      id: 'amigos',
      name: 'Os três amigos',
      say: 'Sadraque, Mesaque e Abede-Nego eram amigos de Daniel. Eles adoravam só a Deus.',
      references: ['Daniel 1.6–7', 'Daniel 3.16–18'],
    },
    {
      id: 'nabucodonosor',
      name: 'O rei Nabucodonosor',
      say: 'Nabucodonosor era o rei da Babilônia. Ele levou o povo de Jerusalém. Deus lhe mostrou que é o Rei maior.',
      references: ['Daniel 1.1–2', 'Daniel 2.47'],
    },
    {
      id: 'belsazar',
      name: 'O rei Belsazar',
      say: 'Belsazar também foi rei da Babilônia. Ele não honrou a Deus.',
      references: ['Daniel 5.1', 'Daniel 5.22–23'],
    },
    {
      id: 'dario',
      name: 'O rei Dario',
      say: 'Dario foi um rei que confiava em Daniel. Ele viu que Deus cuidou de Daniel.',
      references: ['Daniel 6.1–3', 'Daniel 6.25–27'],
    },
  ] satisfies Character[],
  biblicalReferences: ['Daniel 1 a 6'],
  summary:
    'Daniel foi levado para a Babilônia e, com três amigos, continuou fiel a Deus (Daniel 1.1–21). Deus mostrou a Daniel o sonho do rei: uma estátua e uma pedra, e um reino que nunca terá fim (Daniel 2.1–49). Os três amigos não se curvaram à estátua de ouro, e Deus os protegeu no fogo (Daniel 3.1–30). Daniel leu a escrita na parede do rei Belsazar (Daniel 5.1–31). Ele continuou orando quando a lei proibiu, e Deus o protegeu na cova dos leões (Daniel 6.1–28).',
  learningGoal:
    'A criança ouve que Deus é fiel, ouve a oração e reina para sempre, e que o seu povo pode ser fiel a ele mesmo longe de casa.',
  theologicalTheme: 'Deus é fiel e o seu reino não tem fim',
  vocabulary: [
    {
      word: 'Babilônia',
      meaning: 'Terra distante, para onde o povo foi levado (Daniel 1.1–3).',
    },
    { word: 'sonho', meaning: 'O que se vê dormindo (Daniel 2.1).' },
    { word: 'curvar-se', meaning: 'Abaixar-se para adorar (Daniel 3.5).' },
    {
      word: 'fornalha',
      meaning: 'Um forno muito grande e quente (Daniel 3.6).',
    },
    {
      word: 'lei',
      meaning: 'Uma ordem que todos tinham de cumprir (Daniel 6.8).',
    },
    { word: 'cova', meaning: 'Um buraco fundo (Daniel 6.16).' },
    { word: 'orar', meaning: 'Falar com Deus (Daniel 6.10).' },
  ],
  sensitivityNotes: [
    ADULT_NOTE,
    'Deus não é desenhado. O quarto homem na fornalha e o anjo aparecem só como uma luz, sem rosto.',
    'A mão que escreveu na parede não é desenhada.',
    'Guardar os copos é uma brincadeira: o texto não conta que alguém os guardou naquela noite (Daniel 5; Esdras 1.7–11).',
    'Acalmar os leões é uma brincadeira: foi Deus quem fechou a boca deles (Daniel 6.22).',
    'Ficaram fora da narração: a morte de Belsazar (Daniel 5.30), os soldados mortos pelo fogo (3.22) e os acusadores e suas famílias lançados aos leões (6.24).',
  ],
  parentNotes: [
    'O centro da história não é a coragem de Daniel: é Deus, que é fiel ao seu povo e cujo reino não tem fim (Daniel 2.44; 6.26–27).',
    'Deus nem sempre livra do sofrimento. Os três amigos disseram que seriam fiéis mesmo se Deus não os livrasse (Daniel 3.17–18). Evite prometer que quem obedece nunca sofre.',
    'As verduras não são uma receita de saúde: o ponto é a fidelidade, e foi Deus quem cuidou dos quatro (Daniel 1.8–17).',
    'Jesus é o Rei cujo reino não terá fim (Daniel 2.44; Lucas 1.32–33).',
    'Os desenhos são ilustrativos. A aparência das pessoas, das roupas, das estátuas e dos lugares não é informada dessa forma pelo texto bíblico.',
  ],
  /** Perguntas que só o adulto lê, para conversar com a Bíblia aberta. */
  talk: [
    {
      question: 'Quem mostrou o sonho a Daniel?',
      reference: 'Daniel 2.27–28',
    },
    {
      question:
        'Os três amigos seriam fiéis mesmo se Deus não os livrasse. O que isso nos ensina?',
      reference: 'Daniel 3.17–18',
    },
    {
      question: 'O que Daniel fez quando a lei proibiu orar?',
      reference: 'Daniel 6.10',
    },
  ],
  scenes: [
    // Buscar os três amigos e pedir a comida. É nos desafios que a criança acha
    // Daniel: na cena é ele que ela conduz.
    {
      id: 'babilonia',
      title: 'Daniel na Babilônia',
      reference: 'Daniel 1',
      picture:
        'Um pátio do palácio da Babilônia, com uma mesa com a comida do rei. Daniel e três amigos estão ali.',
      narratorText:
        'O rei Nabucodonosor levou muita gente de Jerusalém para a Babilônia. Daniel era um dos jovens levados. Longe de casa, Daniel decidiu continuar fiel a Deus.',
      meeting: {
        say: {
          characterId: 'daniel',
          kind: 'dramatization',
          text: 'Venham, amigos! Vamos ser fiéis a Deus.',
        },
        instruction: 'Toque nos três amigos de Daniel.',
        people: [
          { id: 'babilonia-sadraque', say: 'Sadraque.' },
          { id: 'babilonia-mesaque', say: 'Mesaque.' },
          { id: 'babilonia-abedenego', say: 'Abede-Nego.' },
        ],
        gathered:
          'Daniel e três amigos não quiseram a comida do rei. Pediram verduras e água.',
        gatheredSay: {
          characterId: 'daniel',
          kind: 'dramatization',
          text: 'Podemos comer verduras e beber água?',
        },
        gatheredInstruction: 'Toque nas verduras e na água.',
        callsLabel: 'Pedir a comida',
        calls: [
          {
            id: 'verduras',
            label: 'Verduras',
            art: 'verduras',
            say: 'Verduras!',
          },
          { id: 'agua', label: 'Água', art: 'jarro', say: 'Água!' },
        ],
        closing:
          'Depois de dez dias, eles estavam fortes e saudáveis. Deus lhes deu sabedoria.',
      },
    },
    {
      id: 'sonho',
      title: 'O sonho do rei',
      reference: 'Daniel 2',
      picture:
        'Um quarto à noite, com Daniel e os amigos, e o sonho do rei: uma grande estátua e uma pedra.',
      narratorText: 'O rei teve um sonho e ninguém sabia explicar.',
      activity: {
        instruction: 'Toque em Daniel para orar, depois na estátua e na pedra.',
        order: 'sequencia',
        hotspots: [
          {
            id: 'sonho-orar',
            say: 'Daniel orou com os amigos. Deus mostrou o sonho a Daniel.',
          },
          {
            id: 'sonho-estatua',
            say: 'Era uma grande estátua: ouro, prata, bronze, ferro e barro.',
          },
          {
            id: 'sonho-pedra',
            say: 'Uma pedra a derrubou e virou uma montanha.',
          },
        ],
        done: 'Daniel disse: foi Deus quem mostrou. O reino de Deus nunca terá fim.',
      },
      game: {
        id: 'monte-estatua',
        type: 'puzzle',
        reference: 'Daniel 2.31–33',
        instruction: 'Monte a estátua que o rei viu no sonho.',
        right: 'Isso! Encaixou.',
        done: 'Muito bem! Você montou a estátua do sonho.',
      },
    },
    // Ninguém é jogado no fogo no desenho, e não há soldados. Quem era o quarto
    // homem, a narração não diz.
    {
      id: 'fornalha',
      title: 'Os três amigos e a fornalha',
      reference: 'Daniel 3',
      picture:
        'Uma planície com uma estátua de ouro e pessoas curvadas. Três amigos estão de pé. Depois, uma fornalha de fogo.',
      narratorText: 'O rei fez uma estátua de ouro e mandou todos se curvarem.',
      activity: {
        instruction: 'Toque em quem ficou de pé.',
        order: 'sequencia',
        // Depois do primeiro toque, a fala pede a contagem.
        instructionTaps: 1,
        hotspots: [
          {
            id: 'fornalha-de-pe',
            say: 'Sadraque, Mesaque e Abede-Nego não se curvaram. Eles adoravam só a Deus. O rei mandou jogá-los numa fornalha de fogo. Agora conte os homens no fogo.',
          },
          { id: 'fornalha-homem1', say: 'Um.' },
          { id: 'fornalha-homem2', say: 'Dois.' },
          { id: 'fornalha-homem3', say: 'Três.' },
          {
            id: 'fornalha-homem4',
            say: 'Quatro! O rei viu quatro homens andando no fogo.',
          },
        ],
        done: 'Os três saíram sem se queimar. Deus os protegeu.',
      },
    },
    // A mão que escreveu não é desenhada, e a morte do rei não é narrada.
    {
      id: 'parede',
      title: 'A escrita na parede',
      reference: 'Daniel 5',
      picture:
        'Um salão de festa do rei, com copos de ouro na mesa e uma parede grande.',
      narratorText:
        'O rei Belsazar fez uma festa e usou os copos da casa de Deus.',
      activity: {
        instruction: 'Toque nos copos para guardar.',
        order: 'sequencia',
        // Depois do terceiro copo, a fala pede os toques na parede.
        instructionTaps: 3,
        hotspots: [
          { id: 'parede-copo1', say: 'Um copo.' },
          { id: 'parede-copo2', say: 'Dois copos.' },
          {
            id: 'parede-copo3',
            say: 'Três copos! Uma mão escreveu na parede. O rei ficou com muito medo. Toque na parede para iluminar as palavras.',
          },
          // Sem fala: não cortam a narração.
          { id: 'parede-luz1' },
          { id: 'parede-luz2' },
          {
            id: 'parede-luz3',
            say: 'Daniel leu a escrita: o rei não tinha honrado a Deus, e o seu reino ia acabar.',
          },
        ],
        done: 'Naquela noite, o reino passou para outro rei.',
      },
    },
    // Daniel ora na direção de Jerusalém, que não se vê da Babilônia.
    {
      id: 'oracao',
      title: 'Daniel ora',
      reference: 'Daniel 6.1–15',
      picture: 'O quarto de Daniel, no alto da casa, com uma janela.',
      narratorText:
        'O rei Dario confiava em Daniel. Outros homens ficaram com inveja. Eles fizeram o rei assinar uma lei: ninguém podia orar a não ser ao rei.',
      activity: {
        instruction: 'Toque na janela para abrir.',
        order: 'sequencia',
        // Depois do primeiro toque, a fala pede as três orações.
        instructionTaps: 1,
        hotspots: [
          {
            id: 'oracao-janela',
            say: 'Daniel continuou orando a Deus três vezes por dia, com a janela aberta para Jerusalém. Toque em Daniel: de manhã, ao meio-dia e à tarde.',
          },
          { id: 'oracao-manha', say: 'De manhã, Daniel orou.' },
          { id: 'oracao-meiodia', say: 'Ao meio-dia, Daniel orou.' },
          { id: 'oracao-tarde', say: 'À tarde, Daniel orou.' },
        ],
        done: 'A lei do rei não fez Daniel parar de orar.',
      },
    },
    // Sem figura de anjo, e sem os acusadores.
    {
      id: 'cova',
      title: 'Na cova dos leões',
      reference: 'Daniel 6.16–28',
      picture:
        'Uma cova de pedra com três leões mansos e Daniel. De manhã, o sol nasce e o rei chega.',
      narratorText:
        'O rei ficou triste, mas mandou Daniel para a cova dos leões. Deus enviou o seu anjo e fechou a boca dos leões.',
      activity: {
        instruction: 'Toque em cada leão para acalmar.',
        // O sol e o rei, depois dos leões, podem vir em qualquer ordem.
        order: 'sequencia',
        instructionTaps: 3,
        hotspots: [
          { id: 'cova-leao1', say: 'Um leão quietinho.' },
          { id: 'cova-leao2', say: 'Dois leões quietinhos.' },
          {
            id: 'cova-leao3',
            say: 'Três leões quietinhos! Já é de manhã. Toque no que mudou e, depois, em Daniel.',
          },
          { id: 'cova-sol', say: 'O sol nasceu.' },
          { id: 'cova-rei', say: 'O rei voltou.' },
          {
            id: 'cova-daniel',
            say: 'De manhã, Daniel estava sem nenhum machucado, porque confiou em Deus. O rei mandou dizer a todos que o Deus de Daniel é o Deus vivo.',
          },
        ],
        done: 'Deus cuida do seu povo. O Rei Jesus reina para sempre.',
      },
    },
  ] satisfies DanielScene[] as DanielScene[],
};

// Com o falante, para uma fala encenada nunca sair como se fosse de Noé.
const voice = makeVoice('daniel', 'Daniel');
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
  voice.phaseLine(index, danielStory.scenes[index].title);

/** `sober`: partes sobre o juízo se concluem sem festa. */
export const celebrations: Celebration[] = [
  { sober: false, text: 'Muito bem! Daniel e os amigos ficaram fiéis a Deus.' },
  { sober: false, text: 'Muito bem! O reino de Deus nunca terá fim.' },
  { sober: false, text: 'Muito bem! Deus protegeu os três amigos.' },
  {
    sober: true,
    text: 'Você ouviu esta parte da história. Deus quer ser honrado.',
  },
  { sober: false, text: 'Muito bem! Daniel continuou orando a Deus.' },
  {
    sober: false,
    text: 'Você chegou ao fim da história. Deus cuida do seu povo.',
  },
];

export const celebrationLine = (index: number) =>
  voice.celebrationLine(index, celebrations[index].text);

export const gifts: Gift[] = [
  {
    id: 'verduras',
    afterPhase: 1,
    phase: 1,
    name: 'As verduras',
    line: voice.narration(
      'presente-verduras',
      'Um presente: as verduras que Daniel e os amigos pediram.',
    ),
  },
  // Uma pedra, e não a estátua, para não parecer um ídolo.
  {
    id: 'pedra',
    afterGame: 'monte-estatua',
    phase: 2,
    name: 'A pedra do sonho',
    line: voice.narration(
      'presente-pedra',
      'Um presente: a pedra do sonho. O reino de Deus nunca terá fim.',
    ),
  },
  // Não ocupa lugar no caminho do mapa, que só tem dois.
  {
    id: 'janela',
    afterPhase: 5,
    phase: 5,
    name: 'A janela aberta',
    trail: false,
    line: voice.narration(
      'presente-janela',
      'Um presente: a janela aberta. Daniel orava a Deus todos os dias.',
    ),
  },
  {
    id: 'leao',
    afterPhase: 6,
    phase: 6,
    name: 'O leão quietinho',
    line: voice.narration(
      'presente-leao',
      'Um presente: um leão bem quietinho. Ele lembra que Deus cuida do seu povo.',
    ),
  },
];

/** Daniel não tem jogo de pares. */
export const cards: MemoryCard[] = [];

/** O nome, dito ao abrir o mapa. Só falado. */
export const nameLine = voice.narration('nome-daniel', 'Daniel, fiel a Deus.');

/** Ao abrir "Histórias". */
export const storyLine = voice.narration(
  'historia-daniel',
  'Daniel, fiel a Deus. Longe de casa, Daniel confiou em Deus, e Deus cuidou dele. O reino de Deus nunca terá fim.',
);

/** Ao abrir "Pessoas". */
export const peopleLine = voice.narration(
  'pessoas-instrucao',
  'Estas são as pessoas da história de Daniel. Toque em cada uma para conhecer.',
);

export const characterLine = (id: string) =>
  voice.characterLine(
    danielStory.characters.find((person) => person.id === id)!,
  );

/**
 * Os trechos deste episódio, para o gerador de áudio e para os testes. As falas
 * comuns ficam de fora: já estão em audio/noe.
 */
export function allLines(): NarrationLine[] {
  const shared = [
    ...danielStory.scenes.map((_, i) => phaseLine(i)),
    ...celebrations.map((_, i) => celebrationLine(i)),
    ...gifts.map((gift) => gift.line),
    ...cards.map((card) => card.line),
    nameLine,
    storyLine,
    peopleLine,
    ...danielStory.characters.map((person) => characterLine(person.id)),
    // Dois presentes da mesma fase dizem a mesma frase, em um só arquivo.
    ...new Map(
      gifts.map(closedGiftLine).map((line) => [line.id, line]),
    ).values(),
  ];
  const scenes = danielStory.scenes.flatMap((scene: Scene) => {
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
